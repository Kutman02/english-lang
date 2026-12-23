// Проверяет уроки: у каждого есть правило и 8 упражнений в верном формате.
import { readdirSync, readFileSync } from 'node:fs'

const dir = new URL('../src/data/grammar/', import.meta.url)
const files = readdirSync(dir).filter((name) => name.endsWith('.txt')).sort()
const errors = []
let total = 0

for (const file of files) {
  const fail = (message) => errors.push(`${file}: ${message}`)
  const [rule, practice = ''] = readFileSync(new URL(file, dir), 'utf8').trim().split('\n---\n')
  const ruleLines = rule.split('\n')
  if (!ruleLines[0].startsWith('# ')) fail('нет заголовка')
  if (!ruleLines[1]?.startsWith('> ')) fail('нет примера под заголовком')
  for (const line of ruleLines) {
    if ((line.match(/\*/g) ?? []).length % 2) fail(`непарная звёздочка: ${line}`)
    if (line.startsWith('+ ') && line.split(' | ').length !== 2) fail(`пример без перевода: ${line}`)
  }

  const items = practice.split('\n').filter(Boolean)
  if (items.length !== 8) fail(`${items.length} упражнений вместо 8`)
  total += items.length

  for (const line of items) {
    const kind = line[0]
    const cells = line.slice(2).split(' | ').map((cell) => cell.trim())
    if (!'?=~'.includes(kind) || line[1] !== ' ') fail(`неизвестный тип: ${line}`)
    if (cells.length !== (kind === '~' ? 3 : 4) || cells.some((cell) => !cell)) fail(`не хватает частей: ${line}`)
    if ((line.match(/\*/g) ?? []).length % 2) fail(`непарная звёздочка: ${line}`)
    if (kind !== '~' && cells[0].split('___').length !== 2) fail(`нужен ровно один пропуск: ${line}`)
    if (kind === '?') {
      const options = cells[1].split(' / ')
      if (options.length !== 3 || new Set(options).size !== 3) fail(`нужны три разных варианта: ${line}`)
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Грамматика в порядке: уроков ${files.length}, упражнений ${total}`)
