export type DoorType = 'game' | 'voucher' | 'finale'

export type GameId =
  | 'memory'
  | 'snake'
  | 'quiz'
  | 'pacman'
  | 'snowball'
  | 'invaders'
  | 'flappy'
  | 'puzzle'
  | 'breakout'
  | 'reaction'
  | 'connect4'
  | 'runner'
  | 'words'
  | 'mines'
  | 'tiles'
  | 'stack'

export interface DoorContent {
  day: number
  type: DoorType
  title: string
  subtitle: string
  gameId?: GameId
  voucherEmoji?: string
  voucherHint?: string
}

export const DOORS: DoorContent[] = [
  {
    day: 1,
    type: 'game',
    title: 'Weihnachts-Memory',
    subtitle: 'Finde die passenden Paare!',
    gameId: 'memory',
  },
  {
    day: 2,
    type: 'voucher',
    title: '1× Kinderriegel',
    subtitle: 'Süße Belohnung – einlösen bei Mama oder Papa.',
    voucherEmoji: '🍫',
    voucherHint: 'Zeig diesen Gutschein und hol dir deinen Kinderriegel ab.',
  },
  {
    day: 3,
    type: 'game',
    title: 'Sternen-Snake',
    subtitle: 'Sammle Sterne und werde länger!',
    gameId: 'snake',
  },
  {
    day: 4,
    type: 'voucher',
    title: '10 Min. Extra Fernsehen',
    subtitle: 'Heute darfst du zehn Minuten länger schauen.',
    voucherEmoji: '📺',
    voucherHint: 'Einlösen am gleichen Tag oder später – ein Mal gültig.',
  },
  {
    day: 5,
    type: 'game',
    title: 'Weihnachts-Quiz',
    subtitle: '5 Fragen rund um Advent & Familie.',
    gameId: 'quiz',
  },
  {
    day: 6,
    type: 'voucher',
    title: 'Nikolaus-Kakao',
    subtitle: 'Heiße Schokolade mit Sahne – Nikolaus-Special!',
    voucherEmoji: '☕',
    voucherHint: 'Am besten gemütlich am Abend einlösen.',
  },
  {
    day: 7,
    type: 'game',
    title: 'Pac-Ronja',
    subtitle: 'Punkte fangen, Geistern ausweichen!',
    gameId: 'pacman',
  },
  {
    day: 8,
    type: 'voucher',
    title: '1× Papa/Mama nerven',
    subtitle: 'Offiziell erlaubt – einmal richtig nerven!',
    voucherEmoji: '😜',
    voucherHint: 'Ein Mal einlösen. Eltern müssen mitspielen (fast).',
  },
  {
    day: 9,
    type: 'game',
    title: 'Schneeball-Zielwerfen',
    subtitle: 'Triff so viele Ziele wie möglich!',
    gameId: 'snowball',
  },
  {
    day: 10,
    type: 'voucher',
    title: 'Abendessen aussuchen',
    subtitle: 'Du bestimmst, was es heute Abend gibt.',
    voucherEmoji: '🍝',
    voucherHint: 'Mit Mama/Papa absprechen – und genießen!',
  },
  {
    day: 11,
    type: 'game',
    title: 'Weltraum-Abwehr',
    subtitle: 'Space Invaders lite – Aliens stoppen!',
    gameId: 'invaders',
  },
  {
    day: 12,
    type: 'voucher',
    title: '15 Min. länger aufbleiben',
    subtitle: 'Einmal ein Viertelstündchen Extra.',
    voucherEmoji: '🌙',
    voucherHint: 'Am Abend vor dem Schlafengehen einlösen.',
  },
  {
    day: 13,
    type: 'game',
    title: 'Flappy Engel',
    subtitle: 'Tippe zum Fliegen – und weiche aus!',
    gameId: 'flappy',
  },
  {
    day: 14,
    type: 'voucher',
    title: 'Filmabend – Ronja wählt',
    subtitle: 'Du suchst den Film für den Familienabend aus.',
    voucherEmoji: '🎬',
    voucherHint: 'Popcorn-Empfehlung: extra gemütlich machen.',
  },
  {
    day: 15,
    type: 'game',
    title: 'Schiebepuzzle',
    subtitle: 'Setze das Weihnachtsbild zusammen.',
    gameId: 'puzzle',
  },
  {
    day: 16,
    type: 'voucher',
    title: '1 Hausarbeit streichen',
    subtitle: 'Eine Aufgabe fällt heute aus – deine Wahl.',
    voucherEmoji: '🧹',
    voucherHint: 'Sag Bescheid, welche Hausarbeit du streichen willst.',
  },
  {
    day: 17,
    type: 'game',
    title: 'Ziegel knacken',
    subtitle: 'Breakout – Ball und Paddle in Aktion.',
    gameId: 'breakout',
  },
  {
    day: 18,
    type: 'voucher',
    title: 'Gemeinsam Kekse backen',
    subtitle: 'Backnachmittag mit Mama oder Papa.',
    voucherEmoji: '🍪',
    voucherHint: 'Termin aussuchen und Teig rollen!',
  },
  {
    day: 19,
    type: 'game',
    title: 'Reaktions-Duell',
    subtitle: 'Sei so schnell wie der Blitz!',
    gameId: 'reaction',
  },
  {
    day: 20,
    type: 'voucher',
    title: 'Kissenburg-Abend',
    subtitle: 'Decken, Kissen, gemütlich – offiziell genehmigt.',
    voucherEmoji: '🏰',
    voucherHint: 'Wohnzimmer umbauen und es sich gemütlich machen.',
  },
  {
    day: 21,
    type: 'game',
    title: 'Vier gewinnt',
    subtitle: 'Schlage den Computer!',
    gameId: 'connect4',
  },
  {
    day: 22,
    type: 'voucher',
    title: '1× „Nein“ wird „Ja“',
    subtitle: 'Im vernünftigen Rahmen – einmal Ja statt Nein.',
    voucherEmoji: '✨',
    voucherHint: 'Gilt für eine vernünftige Bitte. Magie mit Grenzen!',
  },
  {
    day: 23,
    type: 'game',
    title: 'Weihnachts-Runner',
    subtitle: 'Springe und sammle Geschenke!',
    gameId: 'runner',
  },
  {
    day: 24,
    type: 'finale',
    title: 'Amazon-Einkaufserlebnis',
    subtitle: 'Bis 25 € – Heiligabend-Bonus nur für dich!',
    voucherEmoji: '🎁',
    voucherHint: 'Gemeinsam bei Amazon stöbern und bis 25 € aussuchen.',
  },
]

