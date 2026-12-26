// DRAFT literacy content (content-drafts/) -> app ContentBundle, for the internal preview only.
// Pure and deterministic. Never changes a status: every stage, lesson, picture and sound stays a draft.
// Reviewer-only fields (x_*, phonetic symbols, checker data) are left behind on purpose; everything a teaching screen needs is kept.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DRAFT_LABEL, SCHEMA_VERSION_1_1 } from "../../packages/content-schema/src/schemas";

type Raw = Record<string, any>;
const lc = (s: string) => s.toLowerCase();
const read = (p: string): Raw => JSON.parse(readFileSync(p, "utf8"));

export interface Report {
  lessons: number;
  blocks: number;
  source_exercises: number;
  exercises: number;
  split_passage_questions: number;
  written_responses: number;
  audio_slots: number;
  audio_slots_with_draft_file: number;
  exercises_that_need_audio: number;
  exercises_that_need_an_adult_to_read: string[];
  images_with_draft_file: number;
}

export function readSource(root: string) {
  const dir = join(root, "content-drafts");
  const lessons: Raw[] = [];
  const exercises: Raw[] = [];
  for (const s of readdirSync(join(dir, "stages")).sort()) {
    for (const f of readdirSync(join(dir, "stages", s, "lessons")).sort()) lessons.push(read(join(dir, "stages", s, "lessons", f)));
    for (const f of readdirSync(join(dir, "stages", s, "exercises")).sort()) exercises.push(...read(join(dir, "stages", s, "exercises", f)).exercises);
  }
  return {
    stages: read(join(dir, "curriculum-map/stages.json")),
    lessons,
    exercises,
    rubrics: read(join(dir, "rubrics/rubrics.json")).rubrics as Raw[],
    assets: [...read(join(dir, "assets-manifest/audio.json")).assets, ...read(join(dir, "assets-manifest/images.json")).assets] as Raw[],
    sound_slots: read(join(dir, "curriculum-map/lexicon.json")).sound_slots as Record<string, { g: string; audio: string }[]>,
    formation: read(join(dir, "curriculum-map/letter_formation.json")),
  };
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

/** What an adult says when a sound has no file. Kept for every sound: if one sound of a word is missing, the adult reads the whole word. */
function readAloud(assets: Raw[], lessons: Raw[]) {
  const keyword = new Map<string, Raw>();
  for (const l of lessons)
    for (const b of l.blocks) if (b.metadata.view === "sound" && !keyword.has(b.metadata.play[0])) keyword.set(b.metadata.play[0], b.metadata);
  const out: Record<string, { en: string; vi: string }> = {};
  for (const a of assets) {
    if (a.asset_type !== "audio" || a.x_kind === "instruction") continue;
    if (a.x_kind === "phoneme") {
      const k = keyword.get(a.asset_id);
      if (!k) throw new Error(`no keyword for the sound ${a.asset_id}`);
      const at = { start: ["at the start of", "đầu"], middle: ["in the middle of", "giữa"], end: ["at the end of", "cuối"] }[k.position as "start" | "middle" | "end"];
      out[lc(a.asset_id)] = {
        en: `Say the SOUND of “${k.grapheme}”, as ${at[0]} “${k.keyword}”. Do not say the letter name.`,
        vi: `Đọc ÂM của “${k.grapheme}”, như ở ${at[1]} từ “${k.keyword}”. Không đọc tên chữ, không thêm “ơ”.`,
      };
    } else {
      const what: Record<string, [string, string]> = {
        word: ["Say the word", "Đọc từ"], letter_name: ["Say the NAME of the letter", "Đọc TÊN chữ cái"],
        rime: ["Say as one piece, do not spell it", "Đọc liền một hơi phần vần, không đánh vần từng chữ"],
        sentence: ["Read the sentence", "Đọc câu"], passage_narration: ["Read the text", "Đọc đoạn"],
      };
      const w = what[a.x_kind];
      if (!w) throw new Error(`no adult line for ${a.asset_id} (${a.x_kind})`);
      const text = ["word", "letter_name", "rime"].includes(a.x_kind) ? a.target : /"([\s\S]+)"/.exec(a.x_script_or_description)![1];
      out[lc(a.asset_id)] = { en: `${w[0]}: “${text}”`, vi: `${w[1]}: “${text}”` };
    }
  }
  return out;
}

export function convert(src: ReturnType<typeof readSource>) {
  // A status other than draft must stop the run: this tool only previews unapproved content.
  for (const x of [...src.stages.stages, ...src.lessons, ...src.exercises])
    if (x.status !== "draft") throw new Error(`expected draft, got ${x.status}: ${x.stage_id ?? x.lesson_id ?? x.exercise_id}`);
  for (const a of src.assets)
    if (a.qa_status !== "MISSING" && a.qa_status !== "DRAFT") throw new Error(`expected a draft or missing file, got ${a.qa_status}: ${a.asset_id}`);

  const hasFile = new Set(src.assets.filter((a) => a.uri).map((a) => a.asset_id as string));
  const rubrics = new Map(src.rubrics.map((r) => [r.rubric_id, r]));
  const report: Report = {
    lessons: src.lessons.length, blocks: 0, source_exercises: src.exercises.length, exercises: 0, split_passage_questions: 0, written_responses: 0,
    audio_slots: src.assets.filter((a) => a.asset_type === "audio").length,
    audio_slots_with_draft_file: src.assets.filter((a) => a.asset_type === "audio" && a.uri).length,
    exercises_that_need_audio: 0, exercises_that_need_an_adult_to_read: [],
    images_with_draft_file: src.assets.filter((a) => a.asset_type === "image" && a.uri).length,
  };

  const exercises: Raw[] = [];
  const idsOf = new Map<string, string[]>(); // source exercise id -> app exercise ids
  for (const e of src.exercises) {
    const id = lc(e.exercise_id);
    const fb = e.feedback;
    const audio = e.x_audio;
    const options = (o: Raw[]) => o.map((x) => ({ id: lc(x.id), text: x.text }));
    const layout = (x: Raw) => ({
      ...(x.x_layout && { layout: x.x_layout }),
      ...(x.x_spots && { spots: x.x_spots.map((s: Raw) => ({ ...s, option: lc(s.option) })) }),
    });
    const base = {
      scoring: null, retry_policy: null, skill_tags: e.skill_tags, lesson_id: lc(e.x_lesson_id), phase: e.x_phase, interaction: e.x_interaction,
      say: { text: e.x_say, vi: e.x_say_vi, audio: lc(audio.say) },
      audio: { stimulus: audio.stimulus.map(lc), explanation: audio.explanation ? lc(audio.explanation) : null, hint: audio.hint ? lc(audio.hint) : null },
      ...(fb.hint && { hint: fb.hint, hint_vi: e.x_hint_vi }),
      ...(e.x_target && { target: e.x_target }),
      ...(e.x_answer_word && { answer_word: e.x_answer_word }),
      ...layout(e),
      ...(e.x_option_media && {
        option_images: Object.entries(e.x_option_media as Record<string, Raw>).map(([o, m]) => ({ option: lc(o), asset_id: lc(m.image), alt: m.alt })),
      }),
      ...(e.x_capital_models && { capital_models: e.x_capital_models }),
    };
    const feedback = fb.explanation ? { feedback: [{ feedback_id: `${id}-fb`, text: fb.explanation, text_vi: e.x_explanation_vi }] } : {};
    const out: Raw[] = [];

    if (e.type === "read_passage_answer") {
      for (const q of e.items) {
        const qid = `${id}-${lc(q.question_id)}`;
        const ordering = !q.options;
        out.push({
          ...base, exercise_id: qid, type: "passage_response", prompt: q.prompt, options: options(q.options),
          answer_key: [lc(e.answer_key[q.question_id])], interaction: q.x_interaction ?? "pick",
          say: { text: q.prompt, vi: q.x_prompt_vi, audio: lc(q.x_audio.say) },
          audio: { stimulus: [], explanation: q.x_audio.explanation ? lc(q.x_audio.explanation) : null, hint: null },
          feedback: [{ feedback_id: `${qid}-fb`, text: q.feedback, text_vi: q.x_feedback_vi }],
          passage_block_id: lc(e.x_passage_block_id), ...layout(q),
        });
        if (ordering) throw new Error(`passage question without options: ${qid}`);
        report.split_passage_questions++;
      }
    } else if (e.type === "single_choice" || e.type === "listen_and_select" || e.type === "multiple_select") {
      const key = Array.isArray(e.answer_key) ? e.answer_key : [e.answer_key];
      out.push({ ...base, ...feedback, exercise_id: id, type: e.type, prompt: e.prompt, options: options(e.options), answer_key: key.map(lc) });
    } else if (e.type === "fill_in") {
      out.push({ ...base, ...feedback, exercise_id: id, type: "typed_answer", prompt: e.prompt, answer_key: [e.answer_key], ...(e.accepted_answers?.length && { accepted_answers: e.accepted_answers }) });
    } else if (e.type === "ordering") {
      const textOf = new Map<string, string>(e.items.map((x: Raw) => [x.id, x.text]));
      out.push({ ...base, ...feedback, exercise_id: id, type: "ordering", prompt: e.prompt, items: e.items.map((x: Raw) => x.text), answer_key: e.answer_key.map((k: string) => textOf.get(k)!) });
    } else if (e.type === "matching") {
      const left: Raw[] = e.items.left;
      out.push({
        ...base, ...feedback, exercise_id: id, type: "matching", prompt: e.prompt, items: left.map((x) => x.text), options: options(e.items.right),
        answer_key: e.answer_key.map(([l, r]: [string, string]) => `${left.findIndex((x) => x.id === l)}:${lc(r)}`),
      });
    } else if (e.type === "short_written_response") {
      // No answer key: the app never judges the learner's own writing. Learner and adult use the rubric as a checklist.
      const rubric = rubrics.get(e.answer_key.rubric_id);
      if (!rubric) throw new Error(`unknown rubric ${e.answer_key.rubric_id} (${id})`);
      out.push({
        ...base, exercise_id: id, type: "short_written_response", prompt: e.prompt, write_mode: e.x_write_mode, adult_note: undefined,
        rubric: { rubric_id: lc(rubric.rubric_id), checklist: rubric.criteria.map((c: Raw) => ({ id: lc(c.criterion_id), text: { en: c.description, vi: c.x_description_vi } })) },
        ...(e.items?.length && { dictation: e.items.map((i: Raw) => ({ text: i.text, audio: lc(i.audio) })) }),
        ...(e.x_letters && { letters: e.x_letters }),
        ...(e.x_word_bank && { word_bank: e.x_word_bank }),
        ...(e.x_model_responses && { model_responses: e.x_model_responses }),
      });
      report.written_responses++;
    } else {
      throw new Error(`unmapped exercise type ${e.type} (${e.exercise_id})`);
    }
    if (e.x_requires_audio) {
      report.exercises_that_need_audio++;
      if (audio.stimulus.some((a: string) => !hasFile.has(a))) report.exercises_that_need_an_adult_to_read.push(e.exercise_id);
    }
    idsOf.set(e.exercise_id, out.map((x) => x.exercise_id));
    exercises.push(...out);
  }
  report.exercises = exercises.length;

  const lessons = [...src.lessons].sort((a, b) => a.order - b.order).map((l) => {
    const blocks: Raw[] = [];
    for (const b of [...l.blocks].sort((a: Raw, c: Raw) => a.order - c.order)) {
      const type = BLOCK_TYPE[b.type];
      if (!type) throw new Error(`unmapped block type ${b.type} (${b.block_id})`);
      const m = b.metadata as Raw;
      const common = { type, examples: b.examples ?? [], asset_refs: (b.asset_refs ?? []).map((a: string) => ({ asset_id: lc(a), optional: true })) };
      const head = { title: m.title, title_vi: m.title_vi, phase: m.x_phase };
      if (b.type !== "exercise") {
        const keep = Object.fromEntries(Object.entries(m).filter(([k]) => !k.startsWith("x_") && !(k in head)));
        const metadata = {
          ...head, ...keep, say: { ...m.say, audio: lc(m.say.audio) }, play: (m.play as string[]).map(lc),
          ...(m.image && { image: lc(m.image) }),
          ...(m.passage && { passage: { title: m.passage.title, text: m.passage.text } }),
        };
        blocks.push({ block_id: lc(b.block_id), ...common, body: b.body ?? null, metadata });
        continue;
      }
      // The app links one exercise per block: one block per exercise.
      const ids: string[] = (m.exercise_ids as string[]).flatMap((x) => {
        const mapped = idsOf.get(x);
        if (!mapped) throw new Error(`${b.block_id} refers to unknown exercise ${x}`);
        return mapped;
      });
      ids.forEach((exercise_id, i) => blocks.push({ block_id: `${lc(b.block_id)}-${i + 1}`, ...common, body: null, metadata: { ...head, exercise_id } }));
    }
    blocks.forEach((b, i) => (b.order = i + 1));
    report.blocks += blocks.length;
    return {
      lesson_id: lc(l.lesson_id), stage_id: lc(l.stage_id), title: l.title, title_vi: l.x_title_vi, order: l.order,
      objectives: l.objectives.map((o: Raw) => o.text), objectives_vi: l.objectives.map((o: Raw) => o.x_text_vi),
      new_graphemes: (l.x_gpc_scope?.new_in_this_lesson ?? []).map((g: string) => g.split("->")[0]), new_tricky_words: l.x_gpc_scope?.tricky_words_new ?? [],
      status: "draft", content_version: l.content_version, prerequisites: l.prerequisites.map(lc), blocks,
    };
  });

  const noNote = (x: Raw[]) => x.map((t) => ({ en: t.en.replace(/ \[threshold: PO decision\]/, "").replace(/ with accuracy at a level set by the PO/, "").replace(/ \/z\//, ""), vi: t.vi }));
  const stages = src.stages.stages.map((s: Raw) => ({
    stage_id: lc(s.stage_id), title: s.title, description: s.description, description_vi: s.x_description_vi, order: s.order,
    status: "draft", curriculum_version: s.curriculum_version, prerequisites: s.prerequisites.map(lc),
    outcomes: noNote(s.x_outcomes), skills: noNote(s.x_skills), exit_criteria: noNote(s.x_exit_criteria),
    planned_lessons: s.x_planned_lessons.map((p: Raw) => ({ lesson_id: lc(p.lesson_id), title: p.title.replace(/ as \/.+\/$/, " as a long vowel") })),
  }));

  const assets = src.assets.filter((a) => a.uri).map((a) => ({
    asset_id: lc(a.asset_id), asset_type: a.asset_type, uri: a.uri, mime_type: a.mime_type, locale: a.locale ?? "en-US",
    target: a.x_kind === "phoneme" ? null : a.target, source: a.source, creator: a.creator, license: a.license, version: a.version,
    qa_status: "pending", transcript_match: null, // no person has checked it
    ...(a.asset_type === "audio" ? { audio_kind: a.x_kind, provenance: a.x_provenance } : {}),
  }));
  const strokes = src.formation.strokes as Record<string, { width: number; paths: string[] }>;
  const bundle = {
    schema_version: SCHEMA_VERSION_1_1, data_class: "ai_draft", placeholder: false, label: DRAFT_LABEL,
    stages, lessons, exercises, assets, qa_approved_lessons: [], learner_progress: [], attempts: [],
    lexicon: Object.fromEntries(Object.entries(src.sound_slots).map(([w, x]) => [w, x.map((s) => ({ g: s.g, audio: lc(s.audio) }))])),
    read_aloud: readAloud(src.assets, src.lessons),
    letterforms: Object.fromEntries(Object.entries(strokes).map(([k, v]) => [k, { ...v, cue: cueOf(src.formation.lowercase, k) }])),
  };
  return { bundle: JSON.parse(JSON.stringify(bundle)) as Raw, report };
}

function cueOf(lowercase: any, k: string): string {
  const x = lowercase[k];
  return typeof x === "string" ? x : (x?.cue ?? "");
}
