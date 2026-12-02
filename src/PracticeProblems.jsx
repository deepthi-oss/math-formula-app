import { useState } from 'react'

const LEVEL_LABEL = { knowledge: 'Knowledge', understanding: 'Understanding', application: 'Application' }
const KIND_LABEL = { quick: '⚡ One-word answer', word: '📖 Word problem' }

// lower-case, no spaces, "2 to 3" → "2:3", no trailing full stop
const normalize = s => s.toLowerCase().replace(/\s+/g, '').replace(/(\d)to(\d)/g, '$1:$2').replace(/\.$/, '')

function Answer({ q }) {
  if (q.type === 'number') return q.unit === '₹' ? `₹${q.answer}` : q.unit ? `${q.answer} ${q.unit}` : String(q.answer)
  return q.answer
}

// One question at a time, endless. `makeQuestion(n)` returns a fresh question for question number n.
export function PracticeQuiz({ makeQuestion, intro }) {
  const [q, setQ] = useState(() => makeQuestion(1))
  const [count, setCount] = useState(1)
  const [score, setScore] = useState(0)
  const [chosen, setChosen] = useState(null)
  const [typed, setTyped] = useState('')
  const [tries, setTries] = useState(0)
  const [result, setResult] = useState(null) // null | 'right' | 'retry' | 'shown'

  const finished = result === 'right' || result === 'shown'

  const mark = ok => {
    if (ok) {
      setResult('right')
      if (tries === 0) setScore(s => s + 1)
    } else {
      setResult(tries === 0 ? 'retry' : 'shown')
    }
    setTries(t => t + 1)
  }

  const chooseOption = opt => {
    if (finished) return
    setChosen(opt)
    mark(opt === q.answer)
  }

  const checkTyped = () => {
    if (finished || typed.trim() === '') return
    if (q.type === 'word') mark(q.accept.includes(normalize(typed)))
    else mark(Number(typed.replace(/[₹,\s]/g, '')) === q.answer)
  }

  const next = () => {
    setQ(makeQuestion(count + 1))
    setCount(c => c + 1)
    setChosen(null)
    setTyped('')
    setTries(0)
    setResult(null)
  }

  return (
    <div className="pp-activity">
      {intro && <p className="pp-intro">{intro}</p>}
      <div className="pp-topbar">
        <span className="pp-qnum">Question {count}</span>
        <span className="pp-score">⭐ {score} right first time</span>
      </div>
      {q.kind && <span className={`pp-kind pp-kind-${q.kind}`}>{KIND_LABEL[q.kind]}</span>}

      <p className="pp-question">{q.text}</p>

      {q.type === 'mcq' ? (
        <div className="pp-options">
          {q.options.map(opt => {
            let cls = ''
            if (finished && opt === q.answer) cls = 'pp-opt-right'
            else if (opt === chosen && result !== 'right') cls = 'pp-opt-wrong'
            return (
              <button key={opt} className={`pp-opt ${cls}`} onClick={() => chooseOption(opt)} disabled={finished}>
                {opt}
              </button>
            )
          })}
        </div>
      ) : (
        <div className="pp-typed">
          {q.unit === '₹' && <span className="pp-unit">₹</span>}
          <input
            className="pp-input"
            inputMode={q.type === 'word' ? 'text' : 'decimal'}
            value={typed}
            disabled={finished}
            placeholder={q.placeholder || 'Your answer'}
            onChange={e => { setTyped(e.target.value); if (result === 'retry') setResult(null) }}
            onKeyDown={e => e.key === 'Enter' && checkTyped()}
          />
          {q.unit && q.unit !== '₹' && <span className="pp-unit">{q.unit}</span>}
          {!finished && <button className="pp-check-btn" onClick={checkTyped}>Check</button>}
        </div>
      )}

      {result === 'retry' && (
        <p className="pp-feedback-wrong">Not quite. Think again and have one more try!</p>
      )}
      {finished && (
        <div className={`pp-explain ${result === 'right' ? 'pp-explain-right' : 'pp-explain-shown'}`}>
          <p className="pp-explain-head">
            {result === 'right' ? '✓ Correct!' : <>The answer is <strong><Answer q={q} /></strong>.</>}
          </p>
          <p className="pp-working">{q.working}</p>
          <button className="pp-next-btn" onClick={next}>Next Question →</button>
        </div>
      )}
    </div>
  )
}

// One topic = its activity + practice sets, switched with a row of tabs.
// Every tab stays mounted (just hidden) so switching doesn't lose a student's progress.
export function TopicWithPractice({ tabs }) {
  const [active, setActive] = useState(0)
  return (
    <div className="pp-topic">
      <div className="pp-tabs">
        {tabs.map((t, i) => (
          <button key={t.label} className={`pp-tab ${i === active ? 'pp-tab-active' : ''}`} onClick={() => setActive(i)}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div key={t.label} style={{ display: i === active ? 'block' : 'none' }}>{t.content}</div>
      ))}
    </div>
  )
}

// Answer key for a topic's activity: one item per round, each hidden until its own button is clicked.
// items: [{ title, question, answer, steps: [string] }]
export function ActivityAnswers({ items }) {
  const [revealed, setRevealed] = useState([])
  const allShown = revealed.length === items.length
  const toggleOne = i => setRevealed(r => (r.includes(i) ? r.filter(x => x !== i) : [...r, i]))

  return (
    <div className="pp-activity">
      <p className="pp-intro">Answers to every round of the activity. Try the activity first, then check here!</p>
      <div className="pp-hw-actions">
        <button className="pp-hw-btn" onClick={() => setRevealed(allShown ? [] : items.map((_, i) => i))}>
          {allShown ? 'Hide' : 'Show'} All Answers
        </button>
      </div>
      <div className="pp-hw-sheet">
        <ol className="pp-hw-list">
          {items.map((item, i) => {
            const shown = revealed.includes(i)
            return (
              <li key={i} className="pp-hw-item">
                <div className="pp-hw-item-top">
                  <span className="pp-hw-level">{item.title}</span>
                  <button className={`pp-hw-reveal ${shown ? 'pp-hw-reveal-on' : ''}`} onClick={() => toggleOne(i)}>
                    {shown ? '🙈 Hide Answer' : '👁 Show Answer'}
                  </button>
                </div>
                <p className="pp-hw-q">{item.question}</p>
                {shown && (
                  <div className="pp-hw-key">
                    <strong>Answer: {item.answer}</strong>
                    {item.steps.length > 0 && (
                      <ul className="pp-ans-steps">{item.steps.map((s, j) => <li key={j}>{s}</li>)}</ul>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

// Per-topic homework settings (how many questions, first question number), kept in this browser only.
const loadSettings = key => {
  try { return JSON.parse(localStorage.getItem(key)) || {} } catch { return {} }
}
const saveSettings = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* private window etc. — settings just aren't remembered */ }
}
const clampInt = (v, lo, hi, fallback) => {
  const n = parseInt(v, 10)
  return Number.isNaN(n) ? fallback : Math.min(hi, Math.max(lo, n))
}

const MORE_BATCH = 6

// A printable sheet of mixed questions with a hidden answer key.
// `makeSheet(count, avoidTexts)` returns `count` fresh questions (one-word first, then word problems).
// The teacher picks how many questions and the first question number; "Add More" appends a batch
// numbered on from the last question, so numbers already given to students never change.
export function HomeworkSheet({ makeSheet, title }) {
  const storeKey = `hw-settings:${title}`
  const saved = loadSettings(storeKey)
  const [countIn, setCountIn] = useState(String(saved.count || 12))
  const [startIn, setStartIn] = useState(String(saved.start || 1))
  const [batches, setBatches] = useState(() => [makeSheet(clampInt(saved.count, 2, 60, 12))])
  const [revealed, setRevealed] = useState([]) // global indices whose answer is showing

  const count = clampInt(countIn, 2, 60, 12)
  const start = clampInt(startIn, 1, 999, 1)
  const all = batches.flat()
  const allShown = all.length > 0 && revealed.length === all.length

  const remember = (c, s) => saveSettings(storeKey, { count: c, start: s })
  const fresh = () => {
    setCountIn(String(count)); setStartIn(String(start))
    remember(count, start)
    setBatches(b => [makeSheet(count, new Set(b.flat().map(q => q.text)))])
    setRevealed([])
  }
  const addMore = () => setBatches(b => [...b, makeSheet(MORE_BATCH, new Set(b.flat().map(q => q.text)))])
  const toggleOne = i => setRevealed(r => (r.includes(i) ? r.filter(x => x !== i) : [...r, i]))
  const toggleAll = () => setRevealed(allShown ? [] : all.map((_, i) => i))

  const renderItem = (q, i, showKind) => {
    const shown = revealed.includes(i)
    return (
      <li key={i} className="pp-hw-item" value={start + i}>
        <div className="pp-hw-item-top">
          <span className="pp-hw-level">{LEVEL_LABEL[q.level]}{showKind ? ` · ${q.kind === 'quick' ? 'One-word' : 'Word problem'}` : ''}</span>
          <button className={`pp-hw-reveal ${shown ? 'pp-hw-reveal-on' : ''}`} onClick={() => toggleOne(i)}>
            {shown ? '🙈 Hide Answer' : '👁 Show Answer'}
          </button>
        </div>
        <p className="pp-hw-q">{q.text}</p>
        {q.type === 'mcq' && (
          <div className="pp-hw-opts">
            {q.options.map((opt, j) => <span key={j}>({'abcd'[j]}) {opt}</span>)}
          </div>
        )}
        {q.type !== 'mcq' && !shown && <p className="pp-hw-blank">Answer: ____________</p>}
        {shown && (
          <p className="pp-hw-key">
            <strong>Answer: <Answer q={q} /></strong> — {q.working}
          </p>
        )}
      </li>
    )
  }

  const first = batches[0]
  let offset = first.length
  return (
    <div className="pp-activity">
      <div className="pp-hw-settings">
        <label>
          How many questions?
          <input className="pp-hw-num" type="number" min="2" max="60" value={countIn} onChange={e => setCountIn(e.target.value)} />
        </label>
        <label>
          Start numbering at Q
          <input className="pp-hw-num" type="number" min="1" max="999" value={startIn}
            onChange={e => { setStartIn(e.target.value); remember(count, clampInt(e.target.value, 1, 999, 1)) }} />
        </label>
      </div>
      <div className="pp-hw-actions">
        <button className="pp-check-btn" onClick={fresh}>🔄 New Homework Sheet</button>
        <button className="pp-hw-btn" onClick={addMore}>➕ Add {MORE_BATCH} More Questions</button>
        <button className="pp-hw-btn" onClick={toggleAll}>{allShown ? 'Hide' : 'Show'} All Answers</button>
        <button className="pp-hw-btn" onClick={() => window.print()}>🖨️ Print</button>
      </div>

      <div className="pp-hw-sheet">
        <h4 className="pp-hw-title">{title}</h4>
        <p className="pp-hw-sub">
          Name: ____________________ &nbsp;&nbsp; Date: ____________ &nbsp;&nbsp; Questions {start} to {start + all.length - 1}
        </p>
        {[['quick', 'Section A: One-word answers'], ['word', 'Section B: Word problems']].map(([kind, heading]) => {
          const items = first.map((q, i) => ({ q, i })).filter(x => x.q.kind === kind)
          if (items.length === 0) return null
          return (
            <div key={kind}>
              <h5 className="pp-hw-section">{heading}</h5>
              <ol className="pp-hw-list">{items.map(({ q, i }) => renderItem(q, i, false))}</ol>
            </div>
          )
        })}
        {batches.slice(1).map((batch, b) => {
          const from = offset
          offset += batch.length
          return (
            <div key={`more-${b}`}>
              <h5 className="pp-hw-section">More questions (Q{start + from} to Q{start + from + batch.length - 1})</h5>
              <ol className="pp-hw-list">{batch.map((q, j) => renderItem(q, from + j, true))}</ol>
            </div>
          )
        })}
      </div>
    </div>
  )
}
