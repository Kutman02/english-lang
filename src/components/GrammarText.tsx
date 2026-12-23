import type { RuleBlock } from '../lib/grammar'
import SpeakButton from './SpeakButton'

/** Текст, где *звёздочками* выделен английский. */
export function RuleText({ text }: { text: string }) {
  return text.split('*').map((part, index) =>
    index % 2 === 1 ? (
      <b key={index} lang="en" className="font-semibold text-pen">
        {part}
      </b>
    ) : (
      part
    ),
  )
}

export default function GrammarText({ blocks }: { blocks: RuleBlock[] }) {
  return (
    <div className="grid gap-5 text-lg">
      {blocks.map((block, index) => {
        if (block.kind === 'text') {
          return (
            <p key={index}>
              <RuleText text={block.text} />
            </p>
          )
        }
        if (block.kind === 'table') {
          return (
            <table key={index} className="w-full border border-grid bg-sheet text-base sm:text-lg">
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join()} className="border-b border-grid last:border-b-0">
                    {row.map((cell, column) => (
                      <td
                        key={column}
                        className={`px-3 py-2.5 align-top sm:px-4 ${
                          column === 1 && row.length > 2 ? 'font-semibold text-pen' : ''
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
        return (
          <ul key={index} className="border-l-2 border-margin pl-4">
            {block.items.map((item) => (
              <li key={item.en} className="flex items-center justify-between gap-3 py-1">
                <div>
                  <p lang="en" className="font-medium">
                    {item.en}
                  </p>
                  <p className="text-base text-soft">{item.ru}</p>
                </div>
                <SpeakButton text={item.en} />
              </li>
            ))}
          </ul>
        )
      })}
    </div>
  )
}
