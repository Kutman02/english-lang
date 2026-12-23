const rules = new Intl.PluralRules('ru')

/** plural(5, 'слово', 'слова', 'слов') → «5 слов» */
export const plural = (value: number, one: string, few: string, many: string) => {
  const form = rules.select(value)
  return `${value} ${form === 'one' ? one : form === 'few' ? few : many}`
}

export const pluralWords = (value: number) => plural(value, 'слово', 'слова', 'слов')
