import { useEffect, useState } from "react";

// Minimal hash router (no router dependency; ADR Q-A4 open). Routes: #/, #/stage/:id, #/lesson/:id, #/search?q=
export type Route =
  | { name: "home" }
  | { name: "stage"; id: string }
  | { name: "lesson"; id: string; only?: string }
  | { name: "search"; q: string }
  | { name: "review" }
  | { name: "guide" }
  | { name: "today" }
  | { name: "exercises" }
  | { name: "exercise"; id: string }
  | { name: "notfound" };

// TU-07 (TU-03 m-1): a malformed %-escape in the URL must not throw; it routes to "notfound".
const decode = (v: string): string | null => {
  try {
    return decodeURIComponent(v);
  } catch {
    return null;
  }
};

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, "") || "/";
  const [path, query = ""] = raw.split("?");
  const seg = path.split("/").filter(Boolean);
  if (seg.length === 0) return { name: "home" };
  if (seg[0] === "stage" && seg[1] && seg.length === 2) {
    const id = decode(seg[1]);
    return id === null ? { name: "notfound" } : { name: "stage", id };
  }
  if (seg[0] === "lesson" && seg[1] && seg.length === 2) {
    const only = new URLSearchParams(query).get("do");
    const id = decode(seg[1]);
    return id === null ? { name: "notfound" } : { name: "lesson", id, ...(only ? { only } : {}) };
  }
  if (seg[0] === "search" && seg.length === 1) return { name: "search", q: new URLSearchParams(query).get("q") ?? "" };
  if (seg[0] === "review" && seg.length === 1) return { name: "review" };
  if (seg[0] === "today" && seg.length === 1) return { name: "today" };
  if (seg[0] === "guide" && seg.length === 1) return { name: "guide" };
  if (seg[0] === "exercises" && seg.length === 1) return { name: "exercises" };
  if (seg[0] === "exercise" && seg[1] && seg.length === 2) {
    const id = decode(seg[1]);
    return id === null ? { name: "notfound" } : { name: "exercise", id };
  }
  return { name: "notfound" };
}

export const href = {
  home: () => "#/",
  stage: (id: string) => `#/stage/${encodeURIComponent(id)}`,
  lesson: (id: string) => `#/lesson/${encodeURIComponent(id)}`,
  /** One exercise of a lesson, on its own. */
  redo: (id: string, exercise: string) => `#/lesson/${encodeURIComponent(id)}?do=${encodeURIComponent(exercise)}`,
  review: () => "#/review",
  guide: () => "#/guide",
  /** The short mixed review of the day. */
  today: () => "#/today",
  exercises: () => "#/exercises",
  exercise: (id: string) => `#/exercise/${encodeURIComponent(id)}`,
  search: (q = "") => (q ? `#/search?q=${encodeURIComponent(q)}` : "#/search"),
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
