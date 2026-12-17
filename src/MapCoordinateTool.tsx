import { useState } from 'react'

const mapFiles = import.meta.glob<string>('../MAP/*.png', { eager: true, query: '?url', import: 'default' })
const maps = Object.entries(mapFiles).map(([path, url]) => ({
  name: path.split('/').pop()!.replace(/\.png$/i, ''),
  url,
})).sort((a, b) => a.name.localeCompare(b.name, 'ja'))

type Point = { x: number; y: number }
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const round = (value: number) => Math.round(clamp(value) * 10000) / 10000

export function MapCoordinateTool() {
  const [mapName, setMapName] = useState(maps[0]?.name ?? '')
  const [point, setPoint] = useState<Point | null>(null)
  const [zoom, setZoom] = useState(1)
  const [message, setMessage] = useState('')
  const [imageError, setImageError] = useState(false)
  const map = maps.find(item => item.name === mapName)
  const output = point ? JSON.stringify({ map: mapName, answer: point }, null, 2) : ''

  function selectMap(name: string) {
    setMapName(name)
    setPoint(null)
    setZoom(1)
    setMessage('')
    setImageError(false)
  }

  function selectPoint(event: React.MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) {
      setPoint(current => current ?? { x: 0.5, y: 0.5 })
      setMessage('')
      return
    }
    const bounds = event.currentTarget.getBoundingClientRect()
    setPoint({ x: round((event.clientX - bounds.left) / bounds.width), y: round((event.clientY - bounds.top) / bounds.height) })
    setMessage('')
  }

  function adjustPoint(event: React.KeyboardEvent<HTMLButtonElement>) {
    const directions: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const direction = directions[event.key]
    if (!direction) return
    event.preventDefault()
    const step = event.shiftKey ? 0.01 : 0.001
    setPoint(current => ({ x: round((current?.x ?? 0.5) + direction[0] * step), y: round((current?.y ?? 0.5) + direction[1] * step) }))
    setMessage('')
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output)
      setMessage('コピーしました。')
    } catch {
      setMessage('コピーできませんでした。下のテキストを選択してコピーしてください。')
    }
  }

  return (
    <main className="coordinate-page">
      <div className="dialogue-heading">
        <div><p className="section-kicker">MAP TOOL</p><h1>マップ座標ツール</h1></div>
        <a href="#quizzes" className="back-link">ホームに戻る</a>
      </div>
      <p className="coordinate-intro">マップを選び、正解の地点をクリックしてください。座標は画像の左上を基準とした0〜1の割合で表示します。</p>
      {!map ? <p role="alert">マップ画像が見つかりませんでした。</p> : <>
        <div className="coordinate-toolbar">
          <label className="map-select-label">マップ
            <select value={mapName} onChange={event => selectMap(event.target.value)}>
              {maps.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
            </select>
          </label>
          <div className="zoom-controls" aria-label="マップの拡大・縮小">
            <button type="button" onClick={() => setZoom(value => Math.max(1, value - 0.5))} disabled={zoom <= 1} aria-label="マップを縮小">−</button>
            <span aria-live="polite">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom(value => Math.min(4, value + 0.5))} disabled={zoom >= 4} aria-label="マップを拡大">＋</button>
          </div>
        </div>
        <div className="coordinate-layout">
          <section className="map-panel" aria-label="正解地点の選択">
            <p className="map-instructions">地点をクリックしてピンを配置。拡大時はスクロールして移動できます。</p>
            {imageError && <p role="alert" className="audio-message">マップ画像を読み込めませんでした。</p>}
            <div className="map-viewport">
              <button type="button" className="coordinate-map" style={{ width: `${zoom * 100}%` }} onClick={selectPoint} onKeyDown={adjustPoint} aria-label={`${map.name}の正解地点を選択。矢印キーで位置を調整できます。`}>
                <img src={map.url} alt="" draggable={false} onError={() => setImageError(true)} />
                {point && <span className="coordinate-pin" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} aria-hidden="true" />}
              </button>
            </div>
            <p className="map-keyboard">キーボード：マップを選択して矢印キーで調整（Shiftを押すと大きく移動）。</p>
          </section>
          <section className="coordinate-result" aria-labelledby="coordinate-title">
            <p className="section-kicker">SELECTED POSITION</p>
            <h2 id="coordinate-title">選択した座標</h2>
            {point ? <>
              <div className="coordinate-values" aria-live="polite"><div><span>X / 左から</span><strong>{point.x.toFixed(4)}</strong></div><div><span>Y / 上から</span><strong>{point.y.toFixed(4)}</strong></div></div>
              <p className="coordinate-note">問題データ用のJSON</p>
              <textarea className="coordinate-output" readOnly value={output} aria-label="コピー用の座標データ" rows={7} onFocus={event => event.currentTarget.select()} />
              <button type="button" className="play-button copy-coordinate" onClick={copyOutput}>座標データをコピー</button>
              <p className="copy-message" role="status">{message}</p>
            </> : <p className="coordinate-empty">マップ上の正解地点を選ぶと、ここに座標が表示されます。</p>}
          </section>
        </div>
      </>}
    </main>
  )
}
