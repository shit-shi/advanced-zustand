import type { devtools as zustandDevtools, persist as zustandPersist } from "zustand/middleware";
import type { immer as zustandImmer } from "zustand/middleware/immer";
import type { temporal as zustandUndoable } from "zundo";

/* 任意类型函数 */
export type ComposeFunction = (...args: any[]) => any;

/* 中间件类型 */
type MiddlewareType<M, O = undefined> = { middleware: M; options?: O }
export type MiddlewareListItem =
  | MiddlewareType<typeof zustandImmer>
  | MiddlewareType<typeof zustandDevtools, Parameters<typeof zustandDevtools>[1]>
  | MiddlewareType<typeof zustandPersist, Parameters<typeof zustandPersist>[1]>
  | MiddlewareType<typeof zustandUndoable, Parameters<typeof zustandUndoable>[1]>
  | MiddlewareType<ComposeFunction, Record<string, any>>;