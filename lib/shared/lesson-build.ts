export type LessonRequest = { goal: string } | { courseId: string; index: number };

export interface LessonOutline {
  course: string;
  lessons: string[];
  index: number;
  objectives: string[];
  approach?: "explain" | "guided" | "project";
  project?: string;
}

/** Display fields only. A preview has no library identity until publication. */
export type LessonPreviewEvent =
  | { opening: { heading: string; body: string } }
  | { outline: LessonOutline }
  | { headings: string[] }
  | { section: { index: number; body: string } }
  | { revising: number[] };

export interface LessonResult {
  resourceId: string;
  courseId?: string;
}

export type LessonEvent = LessonPreviewEvent | { progress: string } | { error: string } | LessonResult;
