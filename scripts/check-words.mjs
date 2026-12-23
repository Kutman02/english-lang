// Проверяет словарь: 25 тем по 40 слов, без повторов, пример содержит само слово.
import { readdirSync, readFileSync } from 'node:fs'

const dir = new URL('../src/data/words/', import.meta.url)
const files = readdirSync(dir).filter((name) => name.endsWith('.txt')).sort()
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const errors = []
const seen = new Map()

for (const file of files) {
  const [title, ...rows] = readFileSync(new URL(file, dir), 'utf8').trim().split('\n')
  if (!title.startsWith('# ')) errors.push(`${file}: нет заголовка`)
  if (rows.length !== 40) errors.push(`${file}: ${rows.length} слов вместо 40`)

  for (const row of rows) {
    const cells = row.split('|')
    const [en, , , example] = cells
    if (cells.length !== 5 || cells.some((cell) => cell.trim() === '' || cell !== cell.trim())) {
      errors.push(`${file}: неверная строка «${row}»`)
      continue
    }
    if (seen.has(en.toLowerCase())) errors.push(`${file}: «${en}» уже есть в ${seen.get(en.toLowerCase())}`)
    seen.set(en.toLowerCase(), file)
    if (!new RegExp(`(?<![\\p{L}])${escape(en)}(?![\\p{L}])`, 'iu').test(example)) {
      errors.push(`${file}: в примере нет слова «${en}»: ${example}`)
    }
  }
}

if (files.length !== 25) errors.push(`тем: ${files.length} вместо 25`)
if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`Словарь в порядке: ${files.length} тем, ${seen.size} слов`)
