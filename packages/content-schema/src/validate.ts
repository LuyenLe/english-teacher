import { ContentBundle, DRAFT_LABEL, FIXTURE_LABEL, NOT_IMPLEMENTED_EXERCISE_TYPES } from "./schemas";

export interface Issue {
  code: string;
  path: string;
  message: string;
}

const CHOICE_TYPES = ["single_choice", "multiple_select", "listen_and_select"];

function dups(ids: string[]): string[] {
  const seen = new Set<string>();
  const out = new Set<string>();
  for (const i of ids) (seen.has(i) ? out : seen).add(i);
  return [...out];
}

export function validateBundle(input: unknown): Issue[] {
  const parsed = ContentBundle.safeParse(input);
  if (!parsed.success) {
    return parsed.error.issues.map((i) => ({
      code: "SCHEMA",
      path: i.path.join("."),
      message: i.message,
    }));
  }
  const b = parsed.data;
  const issues: Issue[] = [];
  const add = (code: string, path: string, message: string) => issues.push({ code, path, message });

  // Labelling / data class
  if (b.data_class === "synthetic") {
    if (!b.placeholder) add("LABEL", "placeholder", "synthetic data must have placeholder: true");
    if (b.label !== FIXTURE_LABEL) add("LABEL", "label", `synthetic data must carry label "${FIXTURE_LABEL}"`);
  } else if (b.data_class === "ai_draft") {
    if (b.placeholder) add("LABEL", "placeholder", "ai_draft content must not be marked placeholder");
    if (b.label !== DRAFT_LABEL) add("LABEL", "label", `ai_draft content must carry label "${DRAFT_LABEL}"`);
    // An AI draft can never look approved: no published or approved item, no approved media.
    for (const x of [...b.stages, ...b.lessons])
      if (x.status !== "draft") add("DRAFT_NOT_DRAFT", "status", `ai_draft item has status ${x.status}`);
    if (b.qa_approved_lessons.length) add("DRAFT_NOT_DRAFT", "qa_approved_lessons", "ai_draft bundle lists approved lessons");
    b.assets.forEach((a) => a.qa_status === "approved" && add("DRAFT_NOT_DRAFT", `assets.${a.asset_id}`, "ai_draft bundle contains approved media"));
  } else if (b.placeholder) {
    add("LABEL", "placeholder", "po_supplied content must not be marked placeholder");
  }

  // Official sound (CEO DR-002): a person's voice, rights confirmed; letter sounds also passed by an independent expert.
  b.assets.forEach((a) => {
    if (a.asset_type !== "audio" || a.qa_status !== "approved") return;
    const p = a.provenance;
    const at = `assets.${a.asset_id}`;
    if (!p) {
      if (b.data_class !== "synthetic") add("AUDIO_NOT_CLEARED", at, "approved audio does not say whose voice it is and who may use it");
      return;
    }
    if (!a.audio_kind && b.data_class !== "synthetic") add("AUDIO_NOT_CLEARED", at, "approved audio does not say what kind of sound it is");
    if (p.voice === "machine") add("AUDIO_NOT_CLEARED", at, "a machine voice can not be approved as official audio");
    if (!p.rights || !(p.rights.commercial_use && p.rights.editing && p.rights.distribution)) add("AUDIO_NOT_CLEARED", at, "rights for commercial use, editing and distribution are not confirmed");
    if (a.audio_kind === "phoneme" && !p.expert_review?.passed) add("AUDIO_NOT_CLEARED", at, "a letter sound needs a passed review by a phonics expert");
    if (p.expert_review && p.expert_review.reviewer === p.speaker) add("AUDIO_NOT_CLEARED", at, "the speaker can not review their own recording");
  });

  // Unique IDs per entity, and block IDs globally
  const check = (kind: string, ids: string[]) =>
    dups(ids).forEach((d) => add("DUPLICATE_ID", kind, `duplicate ${kind} id: ${d}`));
  check("stage_id", b.stages.map((s) => s.stage_id));
  check("lesson_id", b.lessons.map((l) => l.lesson_id));
  check("block_id", b.lessons.flatMap((l) => l.blocks.map((k) => k.block_id)));
  check("exercise_id", b.exercises.map((e) => e.exercise_id));
  check("asset_id", b.assets.map((a) => a.asset_id));
  check("attempt_id", b.attempts.map((a) => a.attempt_id));
  check("learner_progress", b.learner_progress.map((p) => `${p.learner_id}/${p.lesson_id}`));

  const stageIds = new Set(b.stages.map((s) => s.stage_id));
  const lessonIds = new Set(b.lessons.map((l) => l.lesson_id));
  const exerciseById = new Map(b.exercises.map((e) => [e.exercise_id, e]));
  const blockIds = new Set(b.lessons.flatMap((l) => l.blocks.map((k) => k.block_id)));
  const assetIds = new Set(b.assets.map((a) => a.asset_id));
  const qaApproved = new Set(b.qa_approved_lessons);

  b.qa_approved_lessons.forEach((id, i) => {
    if (!lessonIds.has(id)) add("DANGLING_REF", `qa_approved_lessons.${i}`, `unknown lesson ${id}`);
  });

  b.stages.forEach((s, i) =>
    s.prerequisites.forEach((p, j) => {
      if (!stageIds.has(p)) add("DANGLING_REF", `stages.${i}.prerequisites.${j}`, `unknown stage ${p}`);
    }),
  );

  b.lessons.forEach((l, i) => {
    const p = `lessons.${i}`;
    if (!stageIds.has(l.stage_id)) add("DANGLING_REF", `${p}.stage_id`, `unknown stage ${l.stage_id}`);
    l.prerequisites.forEach((q, j) => {
      if (!lessonIds.has(q)) add("DANGLING_REF", `${p}.prerequisites.${j}`, `unknown lesson ${q}`);
    });
    l.blocks.forEach((k, bi) => {
      k.asset_refs.forEach((r, ri) => {
        if (!assetIds.has(r.asset_id) && !r.optional)
          add("MISSING_ASSET", `${p}.blocks.${bi}.asset_refs.${ri}`, `asset ${r.asset_id} does not exist and is not optional`);
      });
      const ex = k.metadata["exercise_id"];
      if (k.type === "exercise" && typeof ex === "string" && !exerciseById.has(ex))
        add("DANGLING_REF", `${p}.blocks.${bi}.metadata.exercise_id`, `unknown exercise ${ex}`);
    });
    if (l.status === "published" && !qaApproved.has(l.lesson_id))
      add("PUBLISHED_WITHOUT_QA", p, `lesson ${l.lesson_id} is published but has not passed content QA`);
  });

  b.exercises.forEach((e, i) => {
    const p = `exercises.${i}`;
    if (e.passage_block_id && !blockIds.has(e.passage_block_id)) add("DANGLING_REF", `${p}.passage_block_id`, `unknown block ${e.passage_block_id}`);
    if (e.type === "short_written_response" && e.rubric) return; // learner's own writing: kept without right/wrong or score, checked with the rubric
    if (NOT_IMPLEMENTED_EXERCISE_TYPES.includes(e.type)) {
      add("FR04_NOT_IMPLEMENTED", `${p}.type`, `exercise type ${e.type} is not implemented (FR-04 blocked)`);
      return;
    }
    if (!e.answer_key || e.answer_key.length === 0)
      add("MISSING_ANSWER_KEY", `${p}.answer_key`, `exercise ${e.exercise_id} has no answer key (rubric is not implemented)`);
    if (CHOICE_TYPES.includes(e.type)) {
      const optIds = new Set((e.options ?? []).map((o) => o.id));
      if (optIds.size < 2) add("BAD_OPTIONS", `${p}.options`, "choice exercise needs at least 2 options");
      (e.answer_key ?? []).forEach((k, j) => {
        if (!optIds.has(k)) add("BAD_ANSWER_KEY", `${p}.answer_key.${j}`, `answer key ${k} is not an option id`);
      });
      if (e.type === "single_choice" && (e.answer_key?.length ?? 0) > 1)
        add("BAD_ANSWER_KEY", `${p}.answer_key`, "single_choice must have exactly one key");
    }
    if (e.type === "ordering" && (!e.items || e.items.length < 2))
      add("BAD_ITEMS", `${p}.items`, "ordering needs at least 2 items");
    // Variants are accepted only when explicitly present in metadata (FR-05).
    if (e.accepted_answers && e.type !== "typed_answer")
      add("BAD_ACCEPTED_ANSWERS", `${p}.accepted_answers`, "accepted_answers only allowed for typed_answer");
  });

  b.learner_progress.forEach((pr, i) => {
    if (!lessonIds.has(pr.lesson_id)) add("DANGLING_REF", `learner_progress.${i}.lesson_id`, `unknown lesson ${pr.lesson_id}`);
  });

  b.attempts.forEach((a, i) => {
    const p = `attempts.${i}`;
    const ex = exerciseById.get(a.exercise_id);
    if (!ex) {
      add("DANGLING_REF", `${p}.exercise_id`, `unknown exercise ${a.exercise_id}`);
      return;
    }
    const hasKey = !NOT_IMPLEMENTED_EXERCISE_TYPES.includes(ex.type) && (ex.answer_key?.length ?? 0) > 0;
    if (a.is_correct !== null && !hasKey)
      add("IS_CORRECT_WITHOUT_KEY", `${p}.is_correct`, "is_correct must be null for exercises without an approved answer key");
    if (a.feedback_id !== null && !(ex.feedback ?? []).some((f) => f.feedback_id === a.feedback_id))
      add("DANGLING_REF", `${p}.feedback_id`, `feedback ${a.feedback_id} not defined on exercise ${ex.exercise_id}`);
  });

  return issues;
}
