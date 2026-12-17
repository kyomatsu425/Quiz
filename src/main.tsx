import React, { useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { createQuestion, getImage } from './dialogue'
import { createSoundQuestion } from './soundQuiz'
import { MapCoordinateTool } from './MapCoordinateTool'
import './style.css'

const quizzes = [
  { category: 'SOUND', title: '射撃音クイズ', description: '射撃音を聞いて、武器の名前を当てよう。' },
  { category: 'LEGEND', title: 'セリフクイズ', description: 'セリフから、話したレジェンドを当てよう。' },
  { category: 'LOCATION', title: 'MAPジオゲッサー', description: '景色をヒントに、マップ上の場所を探そう。' },
  { category: 'RING', title: 'アンチ予想', description: '次の安全地帯を予想しよう。' },
  { category: 'PERK', title: 'パーク当てクイズ', description: '画像から、レジェンドとパークを当てよう。' },
]

function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M50 3 5 83h19l26-48 26 48h19L50 3Z" />
      <path fill="currentColor" d="m50 48-15 28h30L50 48Zm0 9 5.7 11H44.3L50 57Z" fillRule="evenodd" />
      <path fill="currentColor" d="M28 87h44l-5 9H33l-5-9Z" />
    </svg>
  )
}

function QuizIcon({ category }: { category: string }) {
  const paths: Record<string, React.ReactNode> = {
    SOUND: <><path d="M4 10v4h3l4 3V7l-4 3H4Z" /><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></>,
    LEGEND: <><path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" /><path d="M7 10h10M7 13h7" /></>,
    LOCATION: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15M15 6v15" /><circle cx="12" cy="11" r="1.5" /></>,
    RING: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></>,
    PERK: <><path d="m12 2 8 4v6c0 4.5-3 7.6-8 10-5-2.4-8-5.5-8-10V6l8-4Z" /><path d="m12 7 1.2 2.8 3 .3-2.3 2 0.7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3L12 7Z" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{paths[category]}</svg>
}

function App() {
  const currentPage = () => window.location.hash === '#dialogue' ? 'dialogue' : window.location.hash === '#sound' ? 'sound' : window.location.hash === '#map-tool' ? 'map-tool' : 'home'
  const [page, setPage] = useState(currentPage)
  useEffect(() => {
    const updatePage = () => setPage(currentPage())
    window.addEventListener('hashchange', updatePage)
    return () => window.removeEventListener('hashchange', updatePage)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <a className="brand" href="#top" aria-label="Apex Quiz ホーム">
            <LogoMark className="brand-mark" />
            <span>APEX <strong>QUIZ</strong></span>
          </a>
          <span className="header-label">クイズで腕試し</span>
        </div>
      </header>

      {page === 'dialogue' ? <DialogueQuiz /> : page === 'sound' ? <SoundQuiz /> : page === 'map-tool' ? <MapCoordinateTool /> : <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-inner">
            <p className="eyebrow"><span /> APEX QUIZ</p>
            <h1 id="hero-title">その知識、<br /><em>試してみよう。</em></h1>
            <p className="hero-copy">音、セリフ、マップまで。<br />好きなクイズを選んで、Apexの知識に挑戦しよう。</p>
            <a className="hero-link" href="#quizzes">クイズを見る</a>
          </div>
          <div className="hero-art" aria-hidden="true"><LogoMark className="hero-logo" /></div>
        </section>

        <section className="quiz-section" id="quizzes" aria-labelledby="quiz-heading">
          <div className="section-heading">
            <div><p className="section-kicker">SELECT YOUR QUIZ</p><h2 id="quiz-heading">クイズを選ぶ</h2></div>
            <p>遊びたいクイズを見つけよう</p>
          </div>
          <div className="quiz-grid">
            {quizzes.map((quiz) => (
              <article className="quiz-card" key={quiz.category}>
                <div className="card-top"><span className="card-icon"><QuizIcon category={quiz.category} /></span><span className="status">{quiz.category === 'LEGEND' || quiz.category === 'SOUND' ? 'プレイ可能' : '準備中'}</span></div>
                <p className="card-category">{quiz.category}</p>
                <h3>{quiz.title}</h3>
                <p className="card-description">{quiz.description}</p>
                {(quiz.category === 'LEGEND' || quiz.category === 'SOUND') && <a className="card-link" href={quiz.category === 'SOUND' ? '#sound' : '#dialogue'}>クイズに挑戦</a>}
                {quiz.category === 'LOCATION' && <a className="card-link" href="#map-tool">問題作成用ツールを開く</a>}
              </article>
            ))}
          </div>
          <p className="notice">ほかのクイズは現在準備中です。公開をお楽しみに。</p>
        </section>
      </main>}
      <footer><span>APEX QUIZ</span><p>ファンが楽しむためのクイズサイト</p></footer>
    </div>
  )
}

function SoundQuiz() {
  const [question, setQuestion] = useState(() => createSoundQuestion())
  const [selected, setSelected] = useState<string | null>(null)
  const [audioMessage, setAudioMessage] = useState('')
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !question) return
    let active = true
    setAudioMessage('')
    audio.currentTime = 0
    audio.play().catch((error: unknown) => {
      if (!active) return
      if (error instanceof DOMException && error.name === 'AbortError') return
      setAudioMessage(error instanceof DOMException && error.name === 'NotAllowedError'
        ? '自動再生できませんでした。再生ボタンを押してください。'
        : '音声を再生できませんでした。再生ボタンでもう一度お試しください。')
    })
    return () => { active = false; audio.pause() }
  }, [question])

  async function replay() {
    const audio = audioRef.current
    if (!audio) return
    try {
      audio.currentTime = 0
      await audio.play()
      setAudioMessage('')
    } catch {
      setAudioMessage('音声を再生できませんでした。音声ファイルやブラウザの設定を確認してください。')
    }
  }

  function answer(name: string) {
    audioRef.current?.pause()
    setSelected(name)
  }

  function nextQuestion() {
    setQuestion(createSoundQuestion(question?.answer))
    setSelected(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="dialogue-page">
      <div className="dialogue-heading">
        <div><p className="section-kicker">SOUND QUIZ</p><h1>射撃音クイズ</h1></div>
        <a href="#quizzes" className="back-link">ホームに戻る</a>
      </div>
      {!question ? <p role="alert">射撃音が見つかりませんでした。音声ファイルを確認してください。</p> : <>
        <audio ref={audioRef} src={question.audioUrl} preload="auto" onError={() => setAudioMessage('音声を読み込めませんでした。音声ファイルを確認してください。')} />
        {selected === null ? (
          <div className="quiz-play">
            <section className="quote-panel sound-panel" aria-labelledby="sound-heading">
              <p className="section-kicker" id="sound-heading">この射撃音の武器は？</p>
              <button className="play-button" onClick={replay}><span aria-hidden="true">▶</span> 射撃音を再生</button>
              <p className="sound-hint">音を聞いて、武器を選ぼう</p>
              {audioMessage && <p className="audio-message" role="status">{audioMessage}</p>}
            </section>
            <section className="choices-panel" aria-label="回答を選ぶ">
              <p className="choices-label">武器を選択</p>
              <div className="choice-list">
                {question.choices.map(name => <button className="choice-button weapon-choice" key={name} onClick={() => answer(name)}>{name}</button>)}
              </div>
            </section>
          </div>
        ) : (
          <section className="result-panel" aria-live="polite">
            <p className={`result-mark ${selected === question.answer ? 'correct' : 'incorrect'}`} aria-label={selected === question.answer ? '正解' : '不正解'}>{selected === question.answer ? '〇' : '×'}</p>
            <p className="result-label">{selected === question.answer ? '正解！' : '残念！ 正解は…'}</p>
            <h2>{question.answer}</h2>
            <button className="play-button result-play" onClick={replay}><span aria-hidden="true">▶</span> 射撃音をもう一度聞く</button>
            {audioMessage && <p className="audio-message" role="status">{audioMessage}</p>}
            <button className="next-button" onClick={nextQuestion}>次の問題へ</button>
          </section>
        )}
      </>}
    </main>
  )
}

function DialogueQuiz() {
  const [question, setQuestion] = useState(() => createQuestion())
  const [selected, setSelected] = useState<string | null>(null)

  function nextQuestion() {
    setQuestion(createQuestion(question.line))
    setSelected(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="dialogue-page">
      <div className="dialogue-heading">
        <div><p className="section-kicker">LEGEND QUIZ</p><h1>セリフクイズ</h1></div>
        <a href="#quizzes" className="back-link">ホームに戻る</a>
      </div>
      {selected === null ? (
        <div className="quiz-play">
          <section className="quote-panel" aria-labelledby="question-heading">
            <p className="section-kicker" id="question-heading">このセリフを言ったのは？</p>
            <blockquote>「{question.line}」</blockquote>
          </section>
          <section className="choices-panel" aria-label="回答を選ぶ">
            <p className="choices-label">レジェンドを選択</p>
            <div className="choice-list">
              {question.choices.map(name => (
                <button className="choice-button" key={name} onClick={() => setSelected(name)}>
                  <img src={getImage(name)} alt="" /><span>{name}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <section className="result-panel" aria-live="polite">
          <p className={`result-mark ${selected === question.answer ? 'correct' : 'incorrect'}`} aria-label={selected === question.answer ? '正解' : '不正解'}>{selected === question.answer ? '〇' : '×'}</p>
          <p className="result-label">{selected === question.answer ? '正解！' : '残念！ 正解は…'}</p>
          <img className="result-image" src={getImage(question.answer)} alt="" />
          <h2>{question.answer}</h2>
          <blockquote>「{question.line}」</blockquote>
          <button className="next-button" onClick={nextQuestion}>次の問題へ</button>
        </section>
      )}
    </main>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
