import { useState, useEffect } from 'react'
import './App.css'

const STORAGE_KEY = 'habit-tracker-data'

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function loadHabits() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

function computeStreak(habit) {
  const dates = habit.completedDates || []
  if (dates.length === 0) return 0

  const sorted = [...dates].sort().reverse()
  let streak = 0
  const cursor = new Date(todayStr())

  for (const date of sorted) {
    const cursorStr = cursor.toISOString().slice(0, 10)
    if (date === cursorStr) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    } else if (date < cursorStr) {
      break
    }
  }
  return streak
}

function isDoneToday(habit) {
  return (habit.completedDates || []).includes(todayStr())
}

function Dashboard({ habits }) {
  const total = habits.length
  const done = habits.filter(isDoneToday).length
  const rate = total === 0 ? 0 : Math.round((done / total) * 100)

  return (
    <div className="dashboard">
      <div className="stat-card">
        <span className="stat-number">{total}</span>
        <span className="stat-label">Total Habits</span>
      </div>
      <div className="stat-card">
        <span className="stat-number">{done}</span>
        <span className="stat-label">Done Today</span>
      </div>
      <div className="stat-card">
        <span className="stat-number">{rate}%</span>
        <span className="stat-label">Completion Rate</span>
      </div>
    </div>
  )
}

function HabitCard({ habit, onToggle, onDelete }) {
  const done = isDoneToday(habit)
  const streak = computeStreak(habit)

  return (
    <div className={`habit-card${done ? ' done' : ''}`}>
      <button
        className="check-btn"
        onClick={() => onToggle(habit.id)}
        aria-label={done ? 'Mark incomplete' : 'Mark complete'}
      >
        {done ? '✓' : ''}
      </button>
      <div className="habit-info">
        <div className="habit-name">{habit.name}</div>
        <div className="habit-streak">
          {streak > 0 ? `🔥 ${streak}-day streak` : 'No streak yet'}
        </div>
      </div>
      <button
        className="delete-btn"
        onClick={() => onDelete(habit.id)}
        aria-label="Delete habit"
      >
        ×
      </button>
    </div>
  )
}

export default function App() {
  const [habits, setHabits] = useState(loadHabits)
  const [input, setInput] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
  }, [habits])

  function addHabit(e) {
    e.preventDefault()
    const name = input.trim()
    if (!name) return
    setHabits(prev => [
      ...prev,
      { id: Date.now().toString(), name, completedDates: [] },
    ])
    setInput('')
  }

  function toggleHabit(id) {
    const today = todayStr()
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h
        const dates = h.completedDates || []
        const idx = dates.indexOf(today)
        return {
          ...h,
          completedDates: idx === -1 ? [...dates, today] : dates.filter(d => d !== today),
        }
      })
    )
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <>
      <header className="header">
        <h1>Habit Tracker</h1>
        <p className="date">{today}</p>
      </header>

      <Dashboard habits={habits} />

      <form className="add-form" onSubmit={addHabit}>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add a new habit..."
          maxLength={60}
          autoComplete="off"
        />
        <button type="submit">Add</button>
      </form>

      <div className="habits-list">
        {habits.length === 0 ? (
          <p className="empty-state">No habits yet. Add one above!</p>
        ) : (
          habits.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={toggleHabit}
              onDelete={deleteHabit}
            />
          ))
        )}
      </div>
    </>
  )
}
