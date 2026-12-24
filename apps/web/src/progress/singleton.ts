import { source } from "../content/source";
import { loadDefaultBundle } from "../content/load";
import { createStore, lessonOfExercise } from "./store";

const load = loadDefaultBundle();
// One local profile, one store per page load. Tests may import createStore directly with their own DB name.
export const store = createStore(lessonOfExercise(load.ok ? load.bundle : null), source.dbName);

/**
 * Asks the browser not to clear the saved progress when space runs low or the app has not been opened for a while. The browser
 * decides; it may refuse without a word, so this is no promise. Nothing leaves the device.
 */
export function keepSaved() {
  const s = typeof navigator === "undefined" ? undefined : navigator.storage;
  s?.persisted?.().then((yes) => (yes ? undefined : s.persist?.())).catch(() => {});
}
