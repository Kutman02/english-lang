import { useEffect, useEffectEvent, useState } from 'react'
import { useProgress } from '../lib/progress'
import { speak } from '../lib/speech'
import type { ExerciseKind } from '../lib/steps'
import {
  allWords,
  makeOptions,
  normalizeAnswer,
  sharesMeaning,
  splitExample,
  type Word,
} from '../lib/words'
import {
  Blank,
  BuildAnswer,
  ChoiceAnswer,
  Feedback,
  Sheet,
  SpeakAnswer,
  TypeAnswer,
  type Result,
} from './answers'
import SpeakButton from './SpeakButton'

interface ExerciseProps {
  word: Word
  kind: ExerciseKind
  onNext: (correct: boolean) => void
}

const tasks: Record<ExerciseKind, string> = {
  'en-ru': 'Выберите перевод',
  'ru-en': 'Выберите слово по-английски',
  listen: 'Послушайте и выберите перевод',
  gap: 'Вставьте пропущенное слово',
  type: 'Напишите по-английски',
  build: 'Соберите предложение',
  speak: 'Скажите вслух',
}

const checkTyped = (value: string, word: Word) => {
  const typed = normalizeAnswer(value)
  if (typed === normalizeAnswer(word.id)) return true
  // Синоним — не ошибка: просим именно то слово, которое сейчас учим.
  const synonym = allWords.find((item) => normalizeAnswer(item.id) === typed)
  return synonym && sharesMeaning(synonym, word)
    ? `По смыслу подходит, но здесь нужно другое слово, на букву «${word.id[0]}».`
    : false
}

function Prompt({ word, kind, solved }: { word: Word; kind: ExerciseKind; solved: boolean }) {
  const [before, , after] = splitExample(word)

  if (kind === 'listen' && !solved) return <SpeakButton text={word.id} large />

  if (kind === 'speak') {
    return (
      <>
        <p lang="en" className="font-display text-2xl font-semibold sm:text-3xl">
          <span className="on-squared">{word.example}</span>
        </p>
        <p className="text-lg">
          <span className="on-squared">{word.exampleRu}</span>
        </p>
        <span className="rounded-full bg-sheet">
          <SpeakButton text={word.example} />
        </span>
      </>
    )
  }

  if (kind === 'gap' || kind === 'build') {
    return (
      <>
        {kind === 'gap' && (
          <p lang="en" className="font-display text-2xl font-semibold sm:text-3xl">
            <span className="on-squared">
              {before}
              {solved ? <span className="text-pen">{splitExample(word)[1]}</span> : <Blank />}
              {after}
            </span>
          </p>
        )}
        <p className={kind === 'build' ? 'text-xl font-medium sm:text-2xl' : 'text-lg'}>
          <span className="on-squared">{word.exampleRu}</span>
        </p>
      </>
    )
  }

  const showEnglish = kind === 'en-ru' || kind === 'listen'
  return (
    <>
      <p
        lang={showEnglish ? 'en' : 'ru'}
        className="font-display text-3xl font-semibold break-words sm:text-5xl"
      >
        <span className="on-squared">{showEnglish ? word.id : word.ru}</span>
      </p>
      {showEnglish && (
        <p className="font-ipa text-lg text-soft">
          <span className="on-squared">[{word.ipa}]</span>
        </p>
      )}
      {kind === 'type' && !solved && (
        <p lang="en" className="text-lg">
          <span className="on-squared">
            {before}
            <Blank />
            {after}
          </span>
        </p>
      )}
    </>
  )
}

export default function Exercise({ word, kind, onNext }: ExerciseProps) {
  const { autoplay } = useProgress().settings
  const [result, setResult] = useState<Result>(null)
  const [options] = useState(() => makeOptions(word))
  const inRussian = kind === 'en-ru' || kind === 'listen'
  /** В этих заданиях ответ — всё предложение, а не одно слово. */
  const isSentence = kind === 'build' || kind === 'speak'

  const announce = useEffectEvent(() => {
    if (kind === 'listen' || (kind === 'en-ru' && autoplay)) speak(word.id)
  })
  useEffect(() => announce(), [])

  const answer = (correct: boolean) => {
    if (result !== null) return
    setResult(correct)
    if (autoplay && !inRussian && kind !== 'speak') speak(isSentence || kind === 'gap' ? word.example : word.id)
  }

  return (
    <div>
      <h1 className="mb-3 text-lg font-medium">{tasks[kind]}</h1>
      <Sheet>
        <Prompt word={word} kind={kind} solved={result !== null} />
      </Sheet>

      <div className="mt-5">
        {kind === 'type' ? (
          <TypeAnswer
            start={word.id.slice(0, word.id.length > 3 ? 2 : 1)}
            check={(typed) => checkTyped(typed, word)}
            result={result}
            onAnswer={answer}
          />
        ) : kind === 'speak' ? (
          <SpeakAnswer sentence={word.example} result={result} onAnswer={answer} />
        ) : kind === 'build' ? (
          <BuildAnswer sentence={word.example} result={result} onAnswer={answer} />
        ) : (
          <ChoiceAnswer
            options={options.map((option) => (inRussian ? option.ru : option.id))}
            correct={inRussian ? word.ru : word.id}
            lang={inRussian ? 'ru' : 'en'}
            result={result}
            onAnswer={answer}
          />
        )}
      </div>

      <Feedback result={result} onNext={onNext}>
        <p className="flex items-center gap-1">
          <span lang="en" className="font-display text-xl font-semibold">
            {isSentence ? word.example : word.id}
          </span>
          <SpeakButton text={isSentence ? word.example : word.id} />
        </p>
        <p>{isSentence ? word.exampleRu : word.ru}</p>
        {!isSentence && kind !== 'gap' && (
          <p lang="en" className="mt-1 text-soft">
            {word.example}
          </p>
        )}
      </Feedback>
    </div>
  )
}
