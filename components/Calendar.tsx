'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Trash2, Calendar as CalendarIcon, Info } from 'lucide-react'
import styles from './Calendar.module.css'

interface Note {
  id: string
  content: string
  date?: string
  createdAt: number
}

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
]

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']

const HERO_IMAGE = 'https://images.pexels.com/photos/10820017/pexels-photo-10820017.jpeg'

export default function Calendar() {
  const today = useMemo(() => new Date(), [])
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [currentYear, setCurrentYear] = useState(today.getFullYear())
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [notes, setNotes] = useState<Note[]>([])
  const [noteInput, setNoteInput] = useState('')
  const [direction, setDirection] = useState(0)

  // Load notes from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('wall-calendar-notes')
    if (saved) {
      try {
        setNotes(JSON.parse(saved))
      } catch (e) {
        console.error('Failed to load notes')
      }
    }
  }, [])

  // Save notes to localStorage
  useEffect(() => {
    localStorage.setItem('wall-calendar-notes', JSON.stringify(notes))
  }, [notes])

  const getDaysInMonth = useCallback((month: number, year: number) => {
    const firstDay = new Date(year, month, 1).getDay()
    // Adjust for Monday start (0=Sun, 1=Mon... -> 0=Mon, 6=Sun)
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const daysInPrevMonth = new Date(year, month, 0).getDate()
    
    const days: { day: number; currentMonth: boolean; date: Date }[] = []
    
    // Previous month padding
    for (let i = adjustedFirstDay - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i
      days.push({ 
        day, 
        currentMonth: false, 
        date: new Date(year, month - 1, day) 
      })
    }
    
    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ 
        day: i, 
        currentMonth: true, 
        date: new Date(year, month, i) 
      })
    }
    
    // Next month padding
    const totalCells = Math.ceil((adjustedFirstDay + daysInMonth) / 7) * 7
    const remaining = totalCells - days.length
    for (let i = 1; i <= remaining; i++) {
      days.push({ 
        day: i, 
        currentMonth: false, 
        date: new Date(year, month + 1, i) 
      })
    }
    
    return days
  }, [])

  const days = useMemo(() => getDaysInMonth(currentMonth, currentYear), [currentMonth, currentYear, getDaysInMonth])

  const handleDateClick = (date: Date) => {
    // Auto-navigate if clicking a date from previous/next month
    if (date.getMonth() !== currentMonth || date.getFullYear() !== currentYear) {
      setDirection(date > new Date(currentYear, currentMonth, 1) ? 1 : -1)
      setCurrentMonth(date.getMonth())
      setCurrentYear(date.getFullYear())
    }

    if (!startDate || (startDate && endDate)) {
      setStartDate(date)
      setEndDate(null)
    } else if (startDate && !endDate) {
      if (date < startDate) {
        setStartDate(date)
        setEndDate(startDate)
      } else {
        setEndDate(date)
      }
    }
  }

  const changeMonth = (delta: number) => {
    setDirection(delta)
    let newMonth = currentMonth + delta
    let newYear = currentYear
    if (newMonth < 0) {
      newMonth = 11
      newYear -= 1
    } else if (newMonth > 11) {
      newMonth = 0
      newYear += 1
    }
    setCurrentMonth(newMonth)
    setCurrentYear(newYear)
  }

  const addNote = () => {
    if (!noteInput.trim()) return
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      content: noteInput,
      createdAt: Date.now()
    }
    setNotes([newNote, ...notes])
    setNoteInput('')
  }

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id))
  }

  const isInRange = (date: Date) => {
    if (!startDate || !endDate) return false
    return date >= startDate && date <= endDate
  }

  const isSelected = (date: Date) => {
    return (startDate && date.getTime() === startDate.getTime()) || 
           (endDate && date.getTime() === endDate.getTime())
  }

  const isToday = (date: Date) => {
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear()
  }

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      rotateY: direction > 0 ? 45 : -45
    }),
    center: {
      x: 0,
      opacity: 1,
      rotateY: 0
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -100 : 100,
      opacity: 0,
      rotateY: direction > 0 ? -45 : 45
    })
  }

  return (
    <div className={styles.container}>
      <div className={styles.outerWrapper}>
        {/* Spiral Binder Visual */}
        <div className={styles.spiralBinder}>
          {[...Array(12)].map((_, i) => (
            <div key={i} className={styles.spiralLoop} />
          ))}
        </div>

        <div className={styles.calendarPaper}>
          {/* Hero Image Section */}
          <section className={styles.heroSection}>
            <div className={styles.imageWrapper}>
              <img src={HERO_IMAGE} alt="Hero" className={styles.heroImage} />
              <div className={styles.zigzagOverlay}>
                <svg viewBox="0 0 100 40" preserveAspectRatio="none" className={styles.zigzagSvg}>
                  <path d="M0,40 L0,25 L25,10 L50,30 L75,5 L100,20 L100,40 Z" fill="#3498db" />
                </svg>
              </div>
              <div className={styles.monthYearOverlay}>
                <span className={styles.overlayYear}>{currentYear}</span>
                <h1 className={styles.overlayMonth}>{MONTH_NAMES[currentMonth]}</h1>
              </div>
            </div>
          </section>

          <div className={styles.contentGrid}>
            {/* Notes Section */}
            <section className={styles.notesSection}>
              <h3 className={styles.sectionTitle}>Notes</h3>
              <div className={styles.linedPaper}>
                <div className={styles.noteInputArea}>
                  <textarea 
                    placeholder="Jot down general memos..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className={styles.noteTextarea}
                  />
                  <button onClick={addNote} className={styles.addButton}>Add Memo</button>
                </div>
                <div className={styles.notesList}>
                  {notes.length === 0 ? (
                    <p className={styles.emptyText}>No memos for this month.</p>
                  ) : (
                    notes.map(note => (
                      <div key={note.id} className={styles.noteItem}>
                        <p>{note.content}</p>
                        <button onClick={() => deleteNote(note.id)} className={styles.deleteBtn}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                {/* Decorative lines */}
                <div className={styles.bgLines}>
                  {[...Array(12)].map((_, i) => <div key={i} className={styles.line} />)}
                </div>
              </div>
            </section>

            {/* Calendar Grid Section */}
            <section className={styles.calendarSection}>
              <div className={styles.calendarControls}>
                <button onClick={() => changeMonth(-1)} className={styles.navBtn}><ChevronLeft /></button>
                <div className={styles.currentView}>
                  <span>{MONTH_NAMES[currentMonth]} {currentYear}</span>
                </div>
                <button onClick={() => changeMonth(1)} className={styles.navBtn}><ChevronRight /></button>
              </div>

              <div className={styles.weekdayHeader}>
                {WEEKDAYS.map(d => <span key={d}>{d}</span>)}
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`${currentMonth}-${currentYear}`}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  className={styles.daysGrid}
                >
                  {days.map((d, i) => {
                    const dayIsInRange = isInRange(d.date)
                    const dayIsSelected = isSelected(d.date)
                    const dayIsToday = isToday(d.date)
                    const isWeekend = d.date.getDay() === 0 || d.date.getDay() === 6
                    
                    return (
                      <div
                        key={i}
                        onClick={() => handleDateClick(d.date)}
                        className={`
                          ${styles.dayCell} 
                          ${!d.currentMonth ? styles.otherMonth : ''} 
                          ${dayIsSelected ? styles.selected : ''} 
                          ${dayIsInRange ? styles.inRange : ''}
                          ${dayIsToday ? styles.today : ''}
                          ${isWeekend && !dayIsSelected ? styles.weekend : ''}
                          ${startDate && d.date.getTime() === startDate.getTime() ? styles.rangeStart : ''}
                          ${endDate && d.date.getTime() === endDate.getTime() ? styles.rangeEnd : ''}
                        `}
                      >
                        {d.day}
                      </div>
                    )
                  })}
                </motion.div>
              </AnimatePresence>

              <div className={styles.selectionFooter}>
                {!startDate ? (
                  <div className={styles.hint}>
                    <Info size={12} />
                    <span>Click to select range</span>
                  </div>
                ) : (
                  <div className={styles.rangeInfo}>
                    <CalendarIcon size={14} />
                    <span>
                      {startDate.toLocaleDateString()}
                      {endDate && ` - ${endDate.toLocaleDateString()}`}
                    </span>
                    <button className={styles.clearBtn} onClick={() => { setStartDate(null); setEndDate(null); }}>Clear</button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
