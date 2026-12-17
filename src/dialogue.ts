import dialogueText from '../セリフ.md?raw'

const images = import.meta.glob<string>('../画像/*.png', { eager: true, query: '?url', import: 'default' })

export type Question = { line: string; answer: string; choices: string[] }

// 話し方やセリフの題材が近いレジェンドを、各キャラクターごとに選ぶ。
const similar: Record<string, string[]> = {
  'ブラッドハウンド': ['ヴァンテージ', 'シア', 'カタリスト', 'レヴナント'],
  'シア': ['カタリスト', 'ローバ', 'ブラッドハウンド', 'レイス'],
  'クリプト': ['レイス', 'アッシュ', 'バンガロール', 'ヴァルキリー'],
  'ヴァンテージ': ['ホライゾン', 'オクタン', 'ブラッドハウンド', 'パスファインダー'],
  'ヴァルキリー': ['バンガロール', 'オクタン', 'ホライゾン', 'ヴァンテージ'],
  'ライフライン': ['コンジット', 'ニューキャッスル', 'ジブラルタル', 'バンガロール'],
  'ジブラルタル': ['ニューキャッスル', 'ヒューズ', 'ライフライン', 'コンジット'],
  'コンジット': ['ライフライン', 'ワットソン', 'パスファインダー', 'ニューキャッスル'],
  'ローバ': ['カタリスト', 'シア', 'レイス', 'アッシュ'],
  'ニューキャッスル': ['ジブラルタル', 'ライフライン', 'バンガロール', 'コンジット'],
  'ミラージュ': ['オクタン', 'ヒューズ', 'パスファインダー', 'ランパート'],
  'レイス': ['アッシュ', 'カタリスト', 'クリプト', 'ローバ'],
  'パスファインダー': ['コンジット', 'ミラージュ', 'オクタン', 'ライフライン'],
  'オルター': ['マッドマギー', 'レヴナント', 'ランパート', 'レイス'],
  'ホライゾン': ['ヴァンテージ', 'ランパート', 'ワットソン', 'ヴァルキリー'],
  'アッシュ': ['レイス', 'レヴナント', 'コースティック', 'バリスティック'],
  'オクタン': ['ミラージュ', 'ヴァルキリー', 'ヒューズ', 'パスファインダー'],
  'コースティック': ['アッシュ', 'レヴナント', 'ホライゾン', 'カタリスト'],
  'ワットソン': ['コンジット', 'カタリスト', 'ホライゾン', 'ライフライン'],
  'ランパート': ['マッドマギー', 'ヒューズ', 'オルター', 'ホライゾン'],
  'カタリスト': ['シア', 'レイス', 'ワットソン', 'ローバ'],
  'バンガロール': ['ニューキャッスル', 'バリスティック', 'ヴァルキリー', 'ライフライン'],
  'バリスティック': ['ヒューズ', 'バンガロール', 'コースティック', 'アッシュ'],
  'マッドマギー': ['ヒューズ', 'ランパート', 'オルター', 'レヴナント'],
  'ヒューズ': ['マッドマギー', 'バリスティック', 'ミラージュ', 'ジブラルタル'],
  'レヴナント': ['アッシュ', 'コースティック', 'オルター', 'マッドマギー'],
}

// セリフ固有の話題も考慮して候補を優先する。
const themes: Array<[RegExp, string[]]> = [
  [/守|助け|仲間|チーム|回復|シールド/, ['ライフライン', 'ニューキャッスル', 'ジブラルタル', 'コンジット']],
  [/空|飛|浮|ジェット|エンジン/, ['ヴァルキリー', 'ホライゾン', 'オクタン', 'ヴァンテージ']],
  [/狩|運命|主神|同志/, ['ブラッドハウンド', 'ヴァンテージ', 'カタリスト', 'シア']],
  [/科学|実験|変数|重力/, ['コースティック', 'ホライゾン', 'ワットソン', 'クリプト']],
  [/死|殺|恐|抹殺/, ['レヴナント', 'アッシュ', 'コースティック', 'マッドマギー']],
  [/銃|射撃|撃|戦場|訓練|ミサイル/, ['バンガロール', 'バリスティック', 'ヒューズ', 'ニューキャッスル']],
  [/魔法|未来|美|ショー/, ['カタリスト', 'シア', 'ローバ', 'レイス']],
]

const lines: Array<{ line: string; answer: string }> = []
let character = ''
for (const row of dialogueText.split(/\r?\n/)) {
  const heading = row.match(/^#####\s+(.+?)\s*$/)
  if (heading) character = heading[1]
  const quote = row.match(/^\*\s+(.+?)\s*$/)
  if (quote && character && similar[character] && getImage(character)) {
    lines.push({ line: quote[1], answer: character })
  }
}

export function getImage(name: string): string | undefined {
  return images[`../画像/${name}.png`]
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function createQuestion(previousLine?: string): Question {
  const available = lines.length > 1 ? lines.filter(item => item.line !== previousLine) : lines
  if (!available.length) throw new Error('クイズに使えるセリフがありません。')
  const selected = available[Math.floor(Math.random() * available.length)]
  const matchingThemes = themes.filter(([pattern]) => pattern.test(selected.line)).flatMap(([, names]) => names)
  const candidates = [...new Set([...matchingThemes, ...similar[selected.answer]])]
    .filter(name => name !== selected.answer && getImage(name))
  return { ...selected, choices: shuffle([selected.answer, ...candidates.slice(0, 4)]) }
}
