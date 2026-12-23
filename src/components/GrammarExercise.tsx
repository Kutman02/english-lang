import { useState } from 'react'
import { isRightAnswer, solvedSentence, splitDrill, type Drill } from '../lib/grammar'
import { useProgress } from '../lib/progress'
import { speak } from '../lib/speech'
import { shuffle } from '../lib/words'
import { Blank, BuildAnswer, ChoiceAnswer, Feedback, Sheet, TypeAnswer, type Result } from './answers'
import { RuleText } from './GrammarText'
import SpeakButton from './SpeakButton'

const tasks: Record<Drill['kind'], string> = {
  choose: 'Выберите верный вариант',
  type: 'Впишите пропущенное',
  build: 'Соберите предложение',
  question: 'Ответьте на вопрос',
}

export default function GrammarExercise({
  drill,
  onNext,
}: {
  drill: Drill
  onNext: (correct: boolean) => void
}) {
  const { autoplay } = useProgress().settings
  const [result, setResult] = useState<Result>(null)
  const [options] = useState(() => shuffle(drill.answers))
  const { before, note, after } = splitDrill(drill)
  const solution = solvedSentence(drill)

  const answer = (correct: boolean) => {
    if (result !== null) return
    setResult(correct)
    if (autoplay) speak(solution)
  }

  return (
    <div>
      <h1 className="mb-3 text-lg font-medium">{tasks[drill.kind]}</h1>
      <Sheet>
        {drill.kind !== 'build' && (
          <p lang="en" className="font-display text-2xl font-semibold sm:text-3xl">
            <span className="on-squared">
              {drill.kind === 'question' ? (
                drill.sentence
              ) : result !== null ? (
                solution
              ) : (
                <>
                  {before}
                  <Blank />
                  {after}
                </>
              )}
            </span>
          </p>
        )}
        {note && result === null && (
          <p className="text-lg text-pen">
            <span className="on-squared">{note}</span>
          </p>
        )}
        {drill.ru && (
          <p className={drill.kind === 'build' ? 'text-xl font-medium sm:text-2xl' : 'text-lg'}>
            <span className="on-squared">{drill.ru}</span>
          </p>
        )}
      </Sheet>

      <div className="mt-5">
        {drill.kind === 'choose' || drill.kind === 'question' ? (
          <ChoiceAnswer
            options={options}
            correct={drill.answers[0]}
            lang="en"
            result={result}
            onAnswer={answer}
          />
        ) : drill.kind === 'type' ? (
          <TypeAnswer
            start={drill.answers[0][0]}
            check={(typed) => isRightAnswer(drill, typed)}
            result={result}
            onAnswer={answer}
          />
        ) : (
          <BuildAnswer sentence={drill.sentence} result={result} onAnswer={answer} />
        )}
      </div>

      <Feedback result={result} onNext={onNext}>
        <p className="flex items-center gap-1">
          <span lang="en" className="font-display text-xl font-semibold">
            {solution}
          </span>
          <SpeakButton text={solution} />
        </p>
        <p>
          <RuleText text={drill.why} />
        </p>
      </Feedback>
    </div>
  )
}
