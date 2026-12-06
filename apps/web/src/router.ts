import { useEffect, useState } from "react";

// Minimal hash router (no router dependency; ADR Q-A4 open). Routes: #/, #/stage/:id, #/lesson/:id, #/search?q=
export type Route =
  | { name: "home" }
  | { name: "stage"; id: string }
  | { name: "lesson"; id: string }
  | { name: "search"; q: string }
  | { name: "review" }
  | { name: "exercises" }
  | { name: "exercise"; id: string }
  | { name: "notfound" };

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#/, "") || "/";
  const [path, query = ""] = raw.split("?");
  const seg = path.split("/").filter(Boolean);
  if (seg.length === 0) return { name: "home" };
  if (seg[0] === "stage" && seg[1] && seg.length === 2) return { name: "stage", id: decodeURIComponent(seg[1]) };
  if (seg[0] === "lesson" && seg[1] && seg.length === 2) return { name: "lesson", id: decodeURIComponent(seg[1]) };
  if (seg[0] === "search" && seg.length === 1) return { name: "search", q: new URLSearchParams(query).get("q") ?? "" };
  if (seg[0] === "review" && seg.length === 1) return { name: "review" };
  if (seg[0] === "exercises" && seg.length === 1) return { name: "exercises" };
  if (seg[0] === "exercise" && seg[1] && seg.length === 2) return { name: "exercise", id: decodeURIComponent(seg[1]) };
  return { name: "notfound" };
}

export const href = {
  home: () => "#/",
  stage: (id: string) => `#/stage/${encodeURIComponent(id)}`,
  lesson: (id: string) => `#/lesson/${encodeURIComponent(id)}`,
  review: () => "#/review",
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
