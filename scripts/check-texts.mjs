// Проверяет тексты: у каждого предложения есть перевод, после текста 4 вопроса.
import { readdirSync, readFileSync } from 'node:fs'

const dir = new URL('../src/data/texts/', import.meta.url)
const files = readdirSync(dir).filter((name) => name.endsWith('.txt')).sort()
const errors = []

for (const file of files) {
  const fail = (message) => errors.push(`${file}: ${message}`)
  const [text, questions = ''] = readFileSync(new URL(file, dir), 'utf8').trim().split('\n---\n')
  const [title, subtitle, ...lines] = text.split('\n')
  if (!title.startsWith('# ')) fail('нет заголовка')
  if (!subtitle?.startsWith('> ')) fail('нет английского названия')
  if (lines.length < 8) fail('слишком короткий текст')
  for (const line of lines) if (line.split(' | ').length !== 2) fail(`нет перевода: ${line}`)

  const items = questions.split('\n').filter(Boolean)
  if (items.length !== 4) fail(`${items.length} вопросов вместо 4`)
  for (const line of items) {
    const cells = line.slice(2).split(' | ')
    const options = cells[1]?.split(' / ') ?? []
    if (!line.startsWith('? ') || cells.length !== 3) fail(`неверный вопрос: ${line}`)
    if (options.length !== 3 || new Set(options).size !== 3) fail(`нужны три разных варианта: ${line}`)
    if ((line.match(/\*/g) ?? []).length % 2) fail(`непарная звёздочка: ${line}`)
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Тексты в порядке: текстов ${files.length}`)
