import { source } from "../content/source";
import { loadDefaultBundle } from "../content/load";
import { createStore, lessonOfExercise } from "./store";

const load = loadDefaultBundle();
// One local profile, one store per page load. Tests may import createStore directly with their own DB name.
export const store = createStore(lessonOfExercise(load.ok ? load.bundle : null), source.dbName);
