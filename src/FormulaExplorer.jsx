import { useState, useEffect } from 'react'
import { formulaData, gradeRanges } from './formulaConfig'
import NaturalNumberSumActivity from './NaturalNumberSumActivity'
import SquareFloorActivity from './SquareFloorActivity'
import APPredictCheckActivity from './APPredictCheckActivity'
import APDragBuildActivity from './APDragBuildActivity'
import APScoredGameActivity from './APScoredGameActivity'
import APNumberLineActivity from './APNumberLineActivity'
import APPairingActivity from './APPairingActivity'
import APRealWorldActivity from './APRealWorldActivity'
import CircleLearnActivity from './CircleLearnActivity'
import CirclePartsActivity from './CirclePartsActivity'
import ReflectionSymmetryActivity from './ReflectionSymmetryActivity'
import RotationalSymmetryActivity from './RotationalSymmetryActivity'
import CircleThroughPointsActivity from './CircleThroughPointsActivity'
import CircumcenterLocationActivity from './CircumcenterLocationActivity'
import ChordAngleActivity from './ChordAngleActivity'
import SpinningStatueActivity from './SpinningStatueActivity'
import IsoscelesChordActivity from './IsoscelesChordActivity'
import FlagpoleMidpointActivity from './FlagpoleMidpointActivity'
import RightAngleDetectiveActivity from './RightAngleDetectiveActivity'
import TigerStretchActivity, { TIGER_ANSWERS } from './TigerStretchActivity'
import RatioActivity, { RATIO_ANSWERS } from './RatioActivity'
import { PracticeQuiz, HomeworkSheet, TopicWithPractice, ActivityAnswers } from './PracticeProblems'
import { makeRatioQuestion, makeRatioHomework } from './ratioQuestions'
import SharingActivity, { SHARING_ANSWERS } from './SharingActivity'
import { makeSharingQuestion, makeSharingHomework } from './sharingQuestions'

const sectors = [
  { name: 'Arithmetic', icon: '🧮', color: '#F59E0B', bg: '#FFFBEB', border: '#FDE68A' },
  { name: 'Algebra', icon: '📊', color: '#6366F1', bg: '#EEF2FF', border: '#C7D2FE' },
  { name: 'Geometry', icon: '📐', color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
]

function ConceptGroup({ concept, items, icon, bg, color }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="formula-concept-group">
      <div
        className="formula-concept-heading"
        onClick={() => setOpen(o => !o)}
        style={{ cursor: 'pointer', userSelect: 'none' }}
      >
        <span className="formula-concept-icon">{icon}</span>
        <span style={{ flex: 1 }}>{concept}</span>
        <span className="formula-concept-count">{items.length} formulas</span>
        <span className="formula-concept-arrow">{open ? '▼' : '▶'}</span>
      </div>
      {open && (
        <ul className="formula-items" style={{ padding: '16px 20px' }}>
          {items.map((f, j) => (
            <li key={j} className="formula-item">
              <span className="formula-num" style={{ background: bg, color }}>
                {j + 1}
              </span>
              <span className="formula-text">{String(f).split('=')[0].trim()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ActivityConceptGroup({ title, icon, children }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="formula-concept-group">
      <div
        className="formula-concept-heading"
        onClick={() => setOpen(o => !o)}
        style={{ cursor: 'pointer', userSelect: 'none' }}
      >
        <span className="formula-concept-icon">{icon}</span>
        <span style={{ flex: 1 }}>{title}</span>
        <span className="formula-concept-count">Activity</span>
        <span className="formula-concept-arrow">{open ? '▼' : '▶'}</span>
      </div>
      {open && <div className="formula-activity-content">{children}</div>}
    </div>
  )
}
export default function FormulaExplorer() {
  const [sector, setSector] = useState('Algebra')
  const [grade, setGrade] = useState(gradeRanges['Algebra'][0])

  useEffect(() => {
    if (gradeRanges[sector]) {
      setGrade(gradeRanges[sector][0])
    }
  }, [sector])

  const list = formulaData[sector]?.[grade] || []
  const activeSector = sectors.find(s => s.name === sector)
  const hasSequencesActivity = sector === 'Arithmetic' && grade === 'Class 9'
  const hasGeometryClass9Activities = sector === 'Geometry' && grade === 'Class 9'
  const hasProportionalReasoningActivity = sector === 'Arithmetic' && grade === 'Class 8'

  return (
    <div className="explorer-v2">

      <div className="explorer-hero">
        <div className="explorer-hero-text">
          <h1 className="explorer-heading">📚 Formula Explorer</h1>
          <p className="explorer-subheading">Pick a subject and discover the formulas you need!</p>
        </div>
      </div>

      <div className="sector-cards">
        {sectors.map(s => (
          <button
            key={s.name}
            className={`sector-card ${sector === s.name ? 'sector-card-active' : ''}`}
            style={sector === s.name ? { background: s.bg, borderColor: s.color, color: s.color } : {}}
            onClick={() => setSector(s.name)}
          >
            <span className="sector-card-icon">{s.icon}</span>
            <span className="sector-card-name">{s.name}</span>
          </button>
        ))}
      </div>

      <div className="grade-section">
        <span className="grade-label">Select Grade:</span>
        <div className="grade-pills">
          {gradeRanges[sector].map(g => (
            <button
              key={g}
              className={`grade-pill ${grade === g ? 'grade-pill-active' : ''}`}
              style={grade === g ? { background: activeSector?.color, borderColor: activeSector?.color } : {}}
              onClick={() => setGrade(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

          <div className="formula-box" style={{ borderLeftColor: activeSector?.color }}>
            <div className="formula-box-header" style={{ background: activeSector?.bg }}>
              <span className="formula-box-icon">{activeSector?.icon}</span>
              <div>
                <h2 className="formula-box-title" style={{ color: activeSector?.color }}>
                  {sector} Formulas
                </h2>
                <p className="formula-box-sub">{grade}</p>
              </div>
              <span className="formula-count-badge" style={{ background: activeSector?.color }}>
                {list.length} formulas
              </span>
            </div>

            <div className="formula-box-body">
              {list.length === 0 && !hasSequencesActivity && !hasGeometryClass9Activities && !hasProportionalReasoningActivity ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <p className="empty-title">No formulas added yet</p>
                  <p className="empty-sub">Formulas for this grade will appear here once added.</p>
                </div>
              ) : (
                <div className="formula-concepts">
  {hasProportionalReasoningActivity && (
    <div className="formula-topic-section">
      <h3 className="formula-topic-heading">⚖️ Proportional Reasoning - 1</h3>
      <ActivityConceptGroup title="Spot the Same Shape" icon="🐯">
        <TopicWithPractice tabs={[
          { label: 'Activity', icon: '🐯', content: <TigerStretchActivity /> },
          { label: 'Answers', icon: '✅', content: <ActivityAnswers items={TIGER_ANSWERS} /> },
        ]} />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Ratios" icon="➗">
        <TopicWithPractice tabs={[
          { label: 'Activity', icon: '🔍', content: <RatioActivity /> },
          { label: 'Answers', icon: '✅', content: <ActivityAnswers items={RATIO_ANSWERS} /> },
          { label: 'Knowledge', icon: '📘', content: <PracticeQuiz makeQuestion={n => makeRatioQuestion('knowledge', n)} intro="Remember the words and the basic idea of ratios. First 5: one-word answers, then word problems. New questions every time!" /> },
          { label: 'Understanding', icon: '💡', content: <PracticeQuiz makeQuestion={n => makeRatioQuestion('understanding', n)} intro="Use the idea: compare ratios, find missing terms, and spot mistakes. First 5: one-word answers, then word problems." /> },
          { label: 'Application', icon: '🛠️', content: <PracticeQuiz makeQuestion={n => makeRatioQuestion('application', n)} intro="Use ratios to solve problems. First 5: quick one-number answers, then real-life word problems." /> },
          { label: 'Home Work', icon: '📝', content: <HomeworkSheet makeSheet={makeRatioHomework} title="Ratios: Home Work" /> },
        ]} />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Sharing, but Not Equally" icon="🤝">
        <TopicWithPractice tabs={[
          { label: 'Activity', icon: '🤝', content: <SharingActivity /> },
          { label: 'Answers', icon: '✅', content: <ActivityAnswers items={SHARING_ANSWERS} /> },
          { label: 'Knowledge', icon: '📘', content: <PracticeQuiz makeQuestion={n => makeSharingQuestion('knowledge', n)} intro="Remember the steps for sharing in a ratio. First 5: one-word answers, then word problems. New questions every time!" /> },
          { label: 'Understanding', icon: '💡', content: <PracticeQuiz makeQuestion={n => makeSharingQuestion('understanding', n)} intro="Find group sizes and shares, and spot wrong ways of sharing. First 5: one-word answers, then word problems." /> },
          { label: 'Application', icon: '🛠️', content: <PracticeQuiz makeQuestion={n => makeSharingQuestion('application', n)} intro="Share money, ribbons, prizes and profits. First 5: quick one-number answers, then real-life word problems." /> },
          { label: 'Home Work', icon: '📝', content: <HomeworkSheet makeSheet={makeSharingHomework} title="Sharing, but Not Equally: Home Work" /> },
        ]} />
      </ActivityConceptGroup>
    </div>
  )}
  {hasSequencesActivity && (
    <div className="formula-topic-section">
      <h3 className="formula-topic-heading">📚 Sequences and Progressions</h3>
      <ActivityConceptGroup title="Sum of First n Natural Numbers" icon="🪜">
        <NaturalNumberSumActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Square Numbers — Expanding Floor" icon="🔢">
        <SquareFloorActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Predict & Check" icon="🏗️">
        <APPredictCheckActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Drag & Build" icon="🧲">
        <APDragBuildActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Scored Game" icon="🏆">
        <APScoredGameActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Predict the Hop" icon="📍">
        <APNumberLineActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Pairing Match" icon="🤝">
        <APPairingActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="AP Practice — Stadium Predict" icon="🏟️">
        <APRealWorldActivity />
      </ActivityConceptGroup>
    </div>
  )}
  {hasGeometryClass9Activities && (
    <>
      <ActivityConceptGroup title="Discover the Parts of a Circle" icon="🔍">
        <CircleLearnActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Spot the Part — Parts of a Circle" icon="⭕">
        <CirclePartsActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Find the Lines — Reflection Symmetry" icon="🪞">
        <ReflectionSymmetryActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Spin & Count — Rotational Symmetry" icon="🌀">
        <RotationalSymmetryActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="How Many Circles? — Circles Through Points" icon="🔵">
        <CircleThroughPointsActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Where's the Center? — Circumcenter & Triangles" icon="🔺">
        <CircumcenterLocationActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Spin the Thread — Chords and the Angles They Subtend" icon="🚲">
        <ChordAngleActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="The Spinning Statue — Equal Angles, Equal Chords" icon="🤸">
        <SpinningStatueActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Kite Strings — Chords Make Isosceles Triangles" icon="🪁">
        <IsoscelesChordActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Flagpole at the Midpoint — Discover the Right Angle" icon="🚩">
        <FlagpoleMidpointActivity />
      </ActivityConceptGroup>
      <ActivityConceptGroup title="Right-Angle Detective — Find the True Midpoint" icon="🕵️">
        <RightAngleDetectiveActivity />
      </ActivityConceptGroup>
    </>
  )}
  {list.map((item, i) => {
    if (item.concept) {
  return (
    <ConceptGroup
      key={i}
      concept={item.concept}
      items={item.items}
      icon={activeSector?.icon}
      bg={activeSector?.bg}
      color={activeSector?.color}
    />
  )
}
    return (
      <ul key={i} className="formula-items">
        <li className="formula-item">
          <span className="formula-num" style={{ background: activeSector?.bg, color: activeSector?.color }}>
            {i + 1}
          </span>
          <span className="formula-text">
            {typeof item === 'object'
              ? `${item.name} — sides: ${item.sides}, corners: ${item.corners}, angles: ${item.angles} (${item.note})`
              : item}
          </span>
        </li>
      </ul>
    )
  })}
</div>
              )}
            </div>
          </div>
    </div>
  )
}