export interface Line {
  speaker: 'guest' | 'waiter'
  en: string
  ru: string
}

export interface Dialogue {
  title: string
  lines: Line[]
}

export const dialogues: Dialogue[] = [
  {
    title: 'Приветствие и посадка',
    lines: [
      { speaker: 'guest', en: 'Hi, do you have a table for two?', ru: 'Здравствуйте, у вас есть столик на двоих?' },
      { speaker: 'waiter', en: 'Good evening. Yes, we do.', ru: 'Добрый вечер. Да, есть.' },
      { speaker: 'guest', en: 'Thank you.', ru: 'Спасибо.' },
      { speaker: 'waiter', en: 'Please come this way.', ru: 'Проходите сюда, пожалуйста.' },
    ],
  },
  {
    title: 'Заказ напитков',
    lines: [
      { speaker: 'guest', en: 'Could I have a beer, please?', ru: 'Можно мне пиво, пожалуйста?' },
      { speaker: 'waiter', en: 'Of course. One beer.', ru: 'Конечно. Одно пиво.' },
      { speaker: 'guest', en: 'No ice, please.', ru: 'Без льда, пожалуйста.' },
      { speaker: 'waiter', en: 'No problem. I will bring it right away.', ru: 'Без проблем. Сейчас принесу.' },
    ],
  },
  {
    title: 'Основной заказ',
    lines: [
      { speaker: 'guest', en: 'Could we have the menu, please?', ru: 'Можно нам меню, пожалуйста?' },
      { speaker: 'waiter', en: 'Of course, here is the menu.', ru: 'Конечно, вот меню.' },
      { speaker: 'guest', en: 'Could we order now?', ru: 'Можно сделать заказ?' },
      { speaker: 'waiter', en: 'Yes, I am ready to take your order.', ru: 'Да, я готов принять ваш заказ.' },
    ],
  },
  {
    title: 'Счёт и оплата',
    lines: [
      { speaker: 'guest', en: 'Can you bring the bill?', ru: 'Можете принести счёт?' },
      { speaker: 'waiter', en: 'Sure, I will bring the bill.', ru: 'Конечно, я принесу счёт.' },
      { speaker: 'guest', en: 'Can we pay by card?', ru: 'Можно оплатить картой?' },
      { speaker: 'waiter', en: 'Yes, card payment is available.', ru: 'Да, можно оплатить картой.' },
    ],
  },
  {
    title: 'Проблема с блюдом',
    lines: [
      { speaker: 'guest', en: 'This dish is cold.', ru: 'Это блюдо холодное.' },
      { speaker: 'waiter', en: 'I am sorry, I will replace it right away.', ru: 'Извините, я сразу его заменю.' },
      { speaker: 'guest', en: 'Thank you.', ru: 'Спасибо.' },
      { speaker: 'waiter', en: "You're welcome.", ru: 'Пожалуйста.' },
    ],
  },
  {
    title: 'Когда не расслышали',
    lines: [
      { speaker: 'guest', en: 'Could you say that again, please?', ru: 'Повторите, пожалуйста.' },
      { speaker: 'waiter', en: 'Of course, I will repeat it.', ru: 'Конечно, я повторю.' },
      { speaker: 'guest', en: 'Could you speak more slowly, please?', ru: 'Говорите, пожалуйста, помедленнее.' },
      { speaker: 'waiter', en: 'Sure, I will speak more slowly.', ru: 'Конечно, я буду говорить медленнее.' },
    ],
  },
]
