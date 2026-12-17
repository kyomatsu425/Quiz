const audioFiles = import.meta.glob<string>('../射撃音/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})

// ファイル名と資料の表記が異なる武器は、表示名をここで揃える。
const definitions = [
  ['C.A.R', 'C.A.R.', ['R99', 'R301', 'オルタネーター', 'ボルト']],
  ['R99', 'R99', ['C.A.R.', 'オルタネーター', 'ボルト', 'P2020']],
  ['オルタネーター', 'オルタネーター', ['スピットファイア', 'ボルト', 'R99', 'プラウラー']],
  ['ボルト', 'ボルト', ['Lスター', 'RE-45', 'R301', 'C.A.R.']],
  ['プラウラー', 'プラウラー', ['ウィングマン', 'RE-45', 'ヘムロック', 'EVA-8']],
  ['EVA8', 'EVA-8', ['モザンビーク', 'マスティフ', 'トリプルテイク', 'ウィングマン']],
  ['マスティフ', 'マスティフ', ['ピースキーパー', 'EVA-8', 'P2020', 'フラットライン']],
  ['ピースキーパー', 'ピースキーパー', ['マスティフ', 'EVA-8', 'ネメシス', 'ボルト']],
  ['モザンビーク', 'モザンビーク', ['マスティフ', 'ウィングマン', 'EVA-8', 'P2020']],
  ['RE45', 'RE-45', ['ネメシス', 'ボルト', 'R99', 'ハボック']],
  ['P2020', 'P2020', ['ウィングマン', 'モザンビーク', 'オルタネーター', 'RE-45']],
  ['ウィングマン', 'ウィングマン', ['P2020', 'C.A.R.', 'フラットライン', 'ランページ']],
  ['ハボック', 'ハボック', ['ディヴォーション', 'ネメシス', 'ランページ', 'シーラ']],
  ['フラットライン', 'フラットライン', ['スピットファイア', 'ランページ', 'ヘムロック', '30-30']],
  ['ヘムロック', 'ヘムロック', ['フラットライン', 'ネメシス', 'チャージライフル', 'プラウラー']],
  ['R301', 'R301', ['スピットファイア', 'R99', 'センチネル', 'ボルト']],
  ['ネメシス', 'ネメシス', ['ヘムロック', 'RE-45', 'Lスター', 'ディヴォーション']],
  ['ディヴォーション', 'ディヴォーション', ['ハボック', 'シーラ', 'ランページ', 'RE-45']],
  ['Lスター', 'Lスター', ['R301', 'ボルト', 'マスティフ', 'ネメシス']],
  ['スピットファイア', 'スピットファイア', ['R301', 'オルタネーター', 'G7', 'ランページ']],
  ['ランページ', 'ランページ', ['スピットファイア', 'フラットライン', 'チャージライフル', 'C.A.R.']],
  ['G7', 'G7', ['30-30', 'ボセック', 'ウィングマン', 'ロングボウ']],
  ['トリプルテイク', 'トリプルテイク', ['センチネル', '30-30', 'ピースキーパー', 'マスティフ']],
  ['30-30', '30-30', ['トリプルテイク', 'ランページ', 'ロングボウ', 'ボセック']],
  ['ボセック', 'ボセック', ['G7', '30-30', 'ウィングマン', 'ロングボウ']],
  ['チャージライフル', 'チャージライフル', ['トリプルテイク', 'センチネル', 'ピースキーパー', 'ロングボウ']],
  ['ロングボウ', 'ロングボウ', ['センチネル', '30-30', 'G7', 'ボセック']],
  ['センチネル', 'センチネル', ['チャージライフル', 'クレーバー', '30-30', 'マスティフ']],
  ['クレーバー', 'クレーバー', ['センチネル', 'チャージライフル', 'P2020', 'ロングボウ']],
  ['シーラ', 'シーラ', ['ディヴォーション', 'ハボック', 'ランページ', 'チャージライフル']],
  ['投げナイフ', '投げナイフ', ['ウィングマン', 'クレーバー', 'P2020', 'RE-45']],
] satisfies Array<[string, string, string[]]>

export type SoundQuestion = { answer: string; audioUrl: string; choices: string[] }

const weapons = definitions.map(([file, answer, distractors]) => ({
  answer,
  audioUrl: audioFiles[`../射撃音/${file}.mp3`],
  distractors,
})).filter(weapon => weapon.audioUrl)

export function createSoundQuestion(previousAnswer?: string): SoundQuestion | null {
  const available = weapons.length > 1 ? weapons.filter(weapon => weapon.answer !== previousAnswer) : weapons
  if (!available.length) return null
  const weapon = available[Math.floor(Math.random() * available.length)]
  const choices = [weapon.answer, ...weapon.distractors]
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[choices[i], choices[j]] = [choices[j], choices[i]]
  }
  return { answer: weapon.answer, audioUrl: weapon.audioUrl, choices }
}
