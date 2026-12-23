/** Виды шагов занятия. Отдельно от session.ts, чтобы progress.ts мог проверять сохранённое. */
export const STEP_KINDS = [
  'intro',
  'en-ru',
  'ru-en',
  'listen',
  'gap',
  'type',
  'build',
  'speak',
] as const

export type StepKind = (typeof STEP_KINDS)[number]
export type ExerciseKind = Exclude<StepKind, 'intro'>
