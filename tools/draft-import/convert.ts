// DRAFT literacy content (content-drafts/stages, content-drafts/curriculum-map) -> app ContentBundle, for internal preview only.
// Pure and deterministic. Never changes a status: every stage, lesson and title stays marked draft.
// Everything the app schema cannot hold is counted in `report` so a reviewer can see what was lost.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const DRAFT_MARK = "[NHÁP]";
export const DRAFT_LABEL = "NHÁP – CHƯA DUYỆT (DRAFT, NOT APPROVED)";
const GENERIC_INSTRUCTION = "Tap one answer.";

type Raw = Record<string, any>;
const lc = (s: string) => s.toLowerCase();
const read = (p: string): Raw => JSON.parse(readFileSync(p, "utf8"));

export interface Report {
  lessons: number;
  blocks: number;
  source_exercises: number;
  exercises: number;
  excluded_short_written_response: string[];
  split_passage_questions: number;
  need_audio: string[];
  need_image_or_other_asset: string[];
  layout_dependent_ordering_rotated: string[];
  feedback_fields_dropped: { correct: number; incorrect: number; hint: number };
  asset_refs_without_file: number;
}

export function readSource(root: string) {
  const stagesDir = join(root, "content-drafts/stages");
  const lessons: Raw[] = [];
  const exercises: Raw[] = [];
  for (const s of readdirSync(stagesDir).sort()) {
    for (const f of readdirSync(join(stagesDir, s, "lessons")).sort()) lessons.push(read(join(stagesDir, s, "lessons", f)));
    for (const f of readdirSync(join(stagesDir, s, "exercises")).sort()) exercises.push(...read(join(stagesDir, s, "exercises", f)).exercises);
  }
  return { stages: read(join(root, "content-drafts/curriculum-map/stages.json")), lessons, exercises };
}

const BLOCK_TYPE: Record<string, string> = {
  intro: "intro_objectives",
  explanation: "explanation",
  example: "example",
  audio: "audio",
  image: "static_image",
  exercise: "exercise",
  summary: "summary_next",
};

export function convert(src: ReturnType<typeof readSource>) {
  // A status other than draft must stop the run: this tool only previews unapproved content.
  for (const x of [...src.stages.stages, ...src.lessons, ...src.exercises])
    if (x.status !== "draft") throw new Error(`expected draft, got ${x.status}: ${x.stage_id ?? x.lesson_id ?? x.exercise_id}`);

  const report: Report = {
    lessons: src.lessons.length, blocks: 0, source_exercises: src.exercises.length, exercises: 0,
    excluded_short_written_response: [], split_passage_questions: 0, need_audio: [], need_image_or_other_asset: [],
    layout_dependent_ordering_rotated: [], feedback_fields_dropped: { correct: 0, incorrect: 0, hint: 0 }, asset_refs_without_file: 0,
  };
  const passages = new Map<string, string>();
  for (const l of src.lessons) for (const b of l.blocks) if (b.metadata?.passage) passages.set(b.block_id, b.metadata.passage.text);

  const exercises: Raw[] = [];
  const idsOf = new Map<string, string[]>(); // source exercise id -> app exercise ids
  for (const e of src.exercises) {
    if (e.type === "short_written_response") {
      report.excluded_short_written_response.push(e.exercise_id);
      idsOf.set(e.exercise_id, []);
      continue;
    }
    const id = lc(e.exercise_id);
    const fb = e.feedback ?? {};
    for (const k of ["correct", "incorrect", "hint"] as const) if (fb[k]) report.feedback_fields_dropped[k]++;
    // The app shows the same general feedback after a right and a wrong answer, so only the neutral explanation is kept.
    const feedback = fb.explanation ? [{ feedback_id: `${id}-fb`, text: fb.explanation }] : undefined;
    const instr = e.x_instructions && e.x_instructions !== GENERIC_INSTRUCTION ? ` (${e.x_instructions})` : "";
    const base = { scoring: null, retry_policy: null, skill_tags: e.skill_tags, ...(feedback && { feedback }) };
    const options = (o: Raw[]) => o.map((x) => ({ id: lc(x.id), text: x.text }));
    const prompt = `${e.prompt}${instr}`;
    const out: Raw[] = [];

    if (e.type === "read_passage_answer") {
      const passage = passages.get(e.x_passage_block_id);
      if (!passage) throw new Error(`passage block not found for ${e.exercise_id}`);
      for (const q of e.items) {
        const qid = `${id}-${lc(q.question_id)}`;
        out.push({
          exercise_id: qid, type: "passage_response", prompt: `${passage} — ${q.prompt}`, options: options(q.options),
          answer_key: [lc(e.answer_key[q.question_id])], ...base,
          ...(q.feedback && { feedback: [{ feedback_id: `${qid}-fb`, text: q.feedback }] }),
        });
        report.split_passage_questions++;
      }
    } else if (e.type === "single_choice" || e.type === "listen_and_select" || e.type === "multiple_select") {
      const key = Array.isArray(e.answer_key) ? e.answer_key : [e.answer_key];
      out.push({ exercise_id: id, type: e.type, prompt, options: options(e.options), answer_key: key.map(lc), ...base });
    } else if (e.type === "fill_in") {
      out.push({
        exercise_id: id, type: "typed_answer", prompt, answer_key: [e.answer_key],
        ...(e.accepted_answers?.length && { accepted_answers: e.accepted_answers }), ...base,
      });
    } else if (e.type === "ordering") {
      const textOf = new Map<string, string>(e.items.map((x: Raw) => [x.id, x.text]));
      const key = e.answer_key.map((k: string) => textOf.get(k)!);
      let items: string[] = e.items.map((x: Raw) => x.text);
      // The app lists items in authored order; if that already is the answer, rotate by one.
      if (items.join("\u0000") === key.join("\u0000") && new Set(items).size > 1) {
        items = [...items.slice(1), items[0]];
        report.layout_dependent_ordering_rotated.push(e.exercise_id);
      }
      out.push({ exercise_id: id, type: "ordering", prompt, items, answer_key: key, ...base });
    } else if (e.type === "matching") {
      const left: Raw[] = e.items.left;
      const key = e.answer_key.map(([l, r]: [string, string]) => `${left.findIndex((x) => x.id === l)}:${lc(r)}`);
      out.push({ exercise_id: id, type: "matching", prompt, items: left.map((x) => x.text), options: options(e.items.right), answer_key: key, ...base });
    } else {
      throw new Error(`unmapped exercise type ${e.type} (${e.exercise_id})`);
    }
    if (e.x_requires_audio) report.need_audio.push(e.exercise_id);
    else if (e.x_asset_refs?.length) report.need_image_or_other_asset.push(e.exercise_id);
    idsOf.set(e.exercise_id, out.map((x) => x.exercise_id));
    exercises.push(...out);
  }
  report.exercises = exercises.length;

  const lessons = src.lessons.map((l) => {
    const blocks: Raw[] = [];
    for (const b of [...l.blocks].sort((a: Raw, c: Raw) => a.order - c.order)) {
      const type = BLOCK_TYPE[b.type];
      if (!type) throw new Error(`unmapped block type ${b.type} (${b.block_id})`);
      const asset_refs = (b.asset_refs ?? []).map((a: any) => ({ asset_id: lc(typeof a === "string" ? a : a.asset_id), optional: true }));
      report.asset_refs_without_file += asset_refs.length;
      const common = { type, examples: b.examples ?? [], asset_refs };
      if (b.type !== "exercise") {
        blocks.push({ block_id: lc(b.block_id), ...common, body: b.body ?? null, metadata: b.metadata ?? {} });
        continue;
      }
      // The app links one exercise per block: one block per exercise, instruction text on the first.
      const ids: string[] = (b.metadata.exercise_ids as string[]).flatMap((x) => {
        const mapped = idsOf.get(x);
        if (!mapped) throw new Error(`${b.block_id} refers to unknown exercise ${x}`);
        return mapped;
      });
      ids.forEach((exercise_id, i) =>
        blocks.push({
          block_id: `${lc(b.block_id)}-${i + 1}`, ...common, body: i === 0 ? (b.body ?? null) : null,
          metadata: { title: b.metadata.title, exercise_id },
        }),
      );
    }
    blocks.forEach((b, i) => (b.order = i + 1));
    report.blocks += blocks.length;
    return {
      lesson_id: lc(l.lesson_id), stage_id: lc(l.stage_id), title: `${DRAFT_MARK} ${l.title}`, order: l.order,
      objectives: l.objectives.map((o: Raw) => o.text), status: "draft", content_version: l.content_version,
      prerequisites: l.prerequisites.map(lc), blocks,
    };
  });

  const stages = src.stages.stages.map((s: Raw) => ({
    stage_id: lc(s.stage_id), title: `${DRAFT_MARK} ${s.title}`, description: s.description, order: s.order,
    status: "draft", curriculum_version: s.curriculum_version, prerequisites: s.prerequisites.map(lc),
  }));

  const bundle = {
    schema_version: "1.0.0-draft",
    // The schema offers only "synthetic" (= not educational) or "po_supplied"; neither means "AI draft". The label says it.
    data_class: "po_supplied", placeholder: false, label: DRAFT_LABEL,
    stages, lessons, exercises, assets: [], qa_approved_lessons: [], learner_progress: [], attempts: [],
  };
  return { bundle, report };
}
