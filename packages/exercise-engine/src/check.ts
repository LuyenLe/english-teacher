// TU-05 deterministic answer checking (FR-05). Pure functions: no LLM, no network, no clock, no randomness.
// Answer-key formats per type are PROPOSED (schema 1.0.0-draft only says answer_key: string[]); see docs/contract/gaps.md (Q-5, E-*).
import type { Exercise } from "../../content-schema/src/schemas";

export type RejectCode = "FR04_NOT_IMPLEMENTED" | "INVALID_EXERCISE" | "INVALID_SUBMISSION";

export type CheckOutcome =
  | { status: "checked"; is_correct: boolean; feedback_id: string | null }
  // No answer key: nothing to check against; is_correct stays null (CEO Q-03 / G1 decision 3).
  | { status: "not_checkable"; is_correct: null; feedback_id: string | null }
  // Nothing is recorded as an attempt for a rejected call.
  | { status: "rejected"; code: RejectCode; message: string };

type FeedbackItem = NonNullable<Exercise["feedback"]>[number];
const reject = (code: RejectCode, message: string): CheckOutcome => ({ status: "rejected", code, message });
const nfc = (s: string) => s.normalize("NFC");
const isStr = (v: unknown): v is string => typeof v === "string";
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

/** Typed-answer normalisation (CEO decision 2, 06/12): NFC, trim, collapse runs of whitespace, case-insensitive; punctuation kept. */
export const normalizeTyped = (s: string) => nfc(s).trim().replace(/\s+/g, " ").toLowerCase();

/** Feedback selection (CEO decision 3, 06/12). Only Exercise.feedback is used; nothing is authored here.
 *  Wrong answer: the item specific to that answer (for_wrong_answer) if the approved content has one, else the exercise's
 *  general items (those without for_wrong_answer). Correct answer: general items. */
export function selectFeedback(ex: Exercise, answer: unknown, isCorrect: boolean | null): FeedbackItem[] {
  const all = ex.feedback ?? [];
  const general = all.filter((f) => f.for_wrong_answer === undefined);
  if (isCorrect !== false || !isStr(answer)) return general;
  const typed = ex.type === "typed_answer" || (ex.type === "passage_response" && (ex.options?.length ?? 0) === 0);
  if (!typed && ex.type !== "single_choice") return general;
  const norm = (x: string) => (typed ? normalizeTyped(x) : x);
  const specific = all.find((f) => f.for_wrong_answer !== undefined && norm(f.for_wrong_answer) === norm(answer));
  return specific ? [specific] : general;
}

/** feedback_id is recorded only when the selection is exactly one item; otherwise null. */
export function feedbackIdFor(ex: Exercise, answer?: unknown, isCorrect: boolean | null = null): string | null {
  const sel = selectFeedback(ex, answer, isCorrect);
  return sel.length === 1 ? sel[0].feedback_id : null;
}

const sameSet = (a: string[], b: string[]) => a.length === b.length && new Set(a).size === a.length && b.every((x) => a.includes(x));
const dupFree = (a: string[]) => new Set(a).size === a.length;

function checkChoice(ex: Exercise, key: string[], answer: unknown): CheckOutcome {
  const optIds = (ex.options ?? []).map((o) => o.id);
  if (optIds.length < 2) return reject("INVALID_EXERCISE", "choice exercise needs at least 2 options");
  if (!key.every((k) => optIds.includes(k)) || !dupFree(key)) return reject("INVALID_EXERCISE", "answer_key must be distinct option ids");
  if (ex.type === "single_choice" && key.length !== 1) return reject("INVALID_EXERCISE", "single_choice needs exactly one key");
  let picked: string[];
  if (ex.type === "multiple_select") {
    if (!isStrArr(answer)) return reject("INVALID_SUBMISSION", "multiple_select expects an array of option ids");
    picked = answer;
  } else if (ex.type === "single_choice") {
    if (!isStr(answer)) return reject("INVALID_SUBMISSION", "single_choice expects one option id");
    picked = [answer];
  } else {
    // listen_and_select / passage_response with options: one id or an array of ids
    if (isStr(answer)) picked = [answer];
    else if (isStrArr(answer)) picked = answer;
    else return reject("INVALID_SUBMISSION", "expects an option id or an array of option ids");
  }
  if (picked.length === 0) return reject("INVALID_SUBMISSION", "no option selected");
  if (!dupFree(picked)) return reject("INVALID_SUBMISSION", "duplicate option ids");
  if (!picked.every((p) => optIds.includes(p))) return reject("INVALID_SUBMISSION", "unknown option id");
  return { status: "checked", is_correct: sameSet(picked, key), feedback_id: feedbackIdFor(ex, answer, sameSet(picked, key)) };
}

// matching: items = left-hand labels, options = right-hand choices, answer_key entries "<itemIndex>:<optionId>".
// Submission: object { "<itemIndex>": "<optionId>" } covering every item.
function checkMatching(ex: Exercise, key: string[], answer: unknown): CheckOutcome {
  const items = ex.items ?? [];
  const optIds = (ex.options ?? []).map((o) => o.id);
  if (items.length < 2 || optIds.length < 2) return reject("INVALID_EXERCISE", "matching needs >= 2 items and >= 2 options");
  const expected = new Map<string, string>();
  for (const k of key) {
    const m = /^(\d+):(.+)$/.exec(k);
    if (!m || Number(m[1]) >= items.length || !optIds.includes(m[2]) || expected.has(m[1]))
      return reject("INVALID_EXERCISE", `bad matching key "${k}"`);
    expected.set(m[1], m[2]);
  }
  if (expected.size !== items.length) return reject("INVALID_EXERCISE", "matching key must cover every item once");
  if (typeof answer !== "object" || answer === null || Array.isArray(answer)) return reject("INVALID_SUBMISSION", "matching expects an object of item index to option id");
  const sub = answer as Record<string, unknown>;
  const keys = Object.keys(sub);
  if (keys.length !== items.length || !items.every((_, i) => String(i) in sub)) return reject("INVALID_SUBMISSION", "every item needs exactly one match");
  for (const v of Object.values(sub)) if (!isStr(v) || !optIds.includes(v)) return reject("INVALID_SUBMISSION", "unknown option id");
  const ok = [...expected].every(([i, o]) => sub[i] === o);
  return { status: "checked", is_correct: ok, feedback_id: feedbackIdFor(ex, answer, ok) };
}

// ordering: items = the items shown; answer_key = the correct sequence (same multiset as items). Submission: string[].
function checkOrdering(ex: Exercise, key: string[], answer: unknown): CheckOutcome {
  const items = ex.items ?? [];
  if (items.length < 2) return reject("INVALID_EXERCISE", "ordering needs at least 2 items");
  const sorted = (a: string[]) => [...a].map(nfc).sort();
  if (JSON.stringify(sorted(key)) !== JSON.stringify(sorted(items))) return reject("INVALID_EXERCISE", "answer_key must be a permutation of items");
  if (!isStrArr(answer)) return reject("INVALID_SUBMISSION", "ordering expects an array of items");
  if (JSON.stringify(sorted(answer)) !== JSON.stringify(sorted(items))) return reject("INVALID_SUBMISSION", "submission must contain exactly the exercise items");
  const ok = answer.every((a, i) => nfc(a) === nfc(key[i]));
  return { status: "checked", is_correct: ok, feedback_id: feedbackIdFor(ex, answer, ok) };
}

// typed_answer: match after normalizeTyped (trim, collapse whitespace, case-insensitive, punctuation kept) against
// answer_key plus accepted_answers (CEO decision 2).
function checkTyped(ex: Exercise, key: string[], answer: unknown): CheckOutcome {
  if (!isStr(answer)) return reject("INVALID_SUBMISSION", "typed answer expects a string");
  if (answer.trim() === "") return reject("INVALID_SUBMISSION", "empty answer");
  const allowed = [...key, ...(ex.accepted_answers ?? [])].map(normalizeTyped);
  const ok = allowed.includes(normalizeTyped(answer));
  return { status: "checked", is_correct: ok, feedback_id: feedbackIdFor(ex, answer, ok) };
}

export function checkAnswer(ex: Exercise, answer: unknown): CheckOutcome {
  if (ex.type === "short_written_response" && ex.rubric) {
    // The learner's own writing: stored, never judged by the app (no right/wrong, no score).
    const a = answer as { checked?: unknown; text?: unknown } | null;
    if (typeof a !== "object" || a === null || !isStrArr(a.checked)) return reject("INVALID_SUBMISSION", "written response expects { checked: string[], text?: string }");
    return { status: "not_checkable", is_correct: null, feedback_id: null };
  }
  if (ex.type === "short_written_response")
    return reject("FR04_NOT_IMPLEMENTED", "short_written_response is not implemented (FR-04 blocked, CEO Q-02)");
  const key = ex.answer_key ?? [];
  if (key.length === 0) return { status: "not_checkable", is_correct: null, feedback_id: feedbackIdFor(ex) };
  switch (ex.type) {
    case "single_choice":
    case "multiple_select":
    case "listen_and_select":
      return checkChoice(ex, key, answer);
    case "passage_response":
      return (ex.options?.length ?? 0) > 0 ? checkChoice(ex, key, answer) : checkTyped(ex, key, answer);
    case "matching":
      return checkMatching(ex, key, answer);
    case "ordering":
      return checkOrdering(ex, key, answer);
    case "typed_answer":
      return checkTyped(ex, key, answer);
    default:
      return reject("INVALID_EXERCISE", `unknown type ${String(ex.type)}`);
  }
}
