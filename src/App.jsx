import { useState, useEffect, useMemo } from 'react'
import {
  Plus, Trash2, Edit2, Check, X, Search, Calendar,
  Tag, Flag, CheckCircle2, Circle, ListTodo, Filter, Sun, Moon
} from 'lucide-react'

const STORAGE_KEY = 'taskflow_tasks_v1'
const CATEGORY_KEY = 'taskflow_categories_v1'
const THEME_KEY = 'taskflow_theme_v1'

const DEFAULT_CATEGORIES = ['Work', 'Personal', 'Shopping', 'Health']

const PRIORITIES = {
  high: { label: 'High', color: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30' },
  low: { label: 'Low', color: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30' },
}

function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function loadCategories() {
  try {
    const raw = localStorage.getItem(CATEGORY_KEY)
    return raw ? JSON.parse(raw) : DEFAULT_CATEGORIES
  } catch {
    return DEFAULT_CATEGORIES
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [categories, setCategories] = useState(loadCategories)
  const [theme, setTheme] = useState(loadTheme)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all | active | completed
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [formTitle, setFormTitle] = useState('')
  const [formNotes, setFormNotes] = useState('')
  const [formCategory, setFormCategory] = useState(categories[0] || '')
  const [formPriority, setFormPriority] = useState('medium')
  const [formDueDate, setFormDueDate] = useState('')
  const [newCategoryInput, setNewCategoryInput] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  function resetForm() {
    setFormTitle('')
    setFormNotes('')
    setFormCategory(categories[0] || '')
    setFormPriority('medium')
    setFormDueDate('')
    setEditingId(null)
    setShowForm(false)
  }

  function handleAddOrUpdate(e) {
    e.preventDefault()
    if (!formTitle.trim()) return

    if (editingId) {
      setTasks(prev =>
        prev.map(t =>
          t.id === editingId
            ? {
                ...t,
                title: formTitle.trim(),
                notes: formNotes.trim(),
                category: formCategory,
                priority: formPriority,
                dueDate: formDueDate,
              }
            : t
        )
      )
    } else {
      const newTask = {
        id: uid(),
        title: formTitle.trim(),
        notes: formNotes.trim(),
        category: formCategory,
        priority: formPriority,
        dueDate: formDueDate,
        completed: false,
        createdAt: new Date().toISOString(),
      }
      setTasks(prev => [newTask, ...prev])
    }
    resetForm()
  }

  function startEdit(task) {
    setEditingId(task.id)
    setFormTitle(task.title)
    setFormNotes(task.notes || '')
    setFormCategory(task.category)
    setFormPriority(task.priority)
    setFormDueDate(task.dueDate || '')
    setShowForm(true)
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  function toggleComplete(id) {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  function addCategory() {
    const name = newCategoryInput.trim()
    if (name && !categories.includes(name)) {
      setCategories(prev => [...prev, name])
      setFormCategory(name)
    }
    setNewCategoryInput('')
  }

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        if (filterStatus === 'active' && t.completed) return false
        if (filterStatus === 'completed' && !t.completed) return false
        if (filterCategory !== 'all' && t.category !== filterCategory) return false
        if (filterPriority !== 'all' && t.priority !== filterPriority) return false
        if (search.trim()) {
          const q = search.toLowerCase()
          return (
            t.title.toLowerCase().includes(q) ||
            (t.notes || '').toLowerCase().includes(q)
          )
        }
        return true
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate)
        if (a.dueDate) return -1
        if (b.dueDate) return 1
        return new Date(b.createdAt) - new Date(a.createdAt)
      })
  }, [tasks, search, filterStatus, filterCategory, filterPriority])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter(t => t.completed).length
    const overdue = tasks.filter(
      t => !t.completed && t.dueDate && t.dueDate < new Date().toISOString().slice(0, 10)
    ).length
    return { total, completed, active: total - completed, overdue }
  }, [tasks])

  function isOverdue(task) {
    return (
      !task.completed &&
      task.dueDate &&
      task.dueDate < new Date().toISOString().slice(0, 10)
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-slate-50 to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <ListTodo size={22} />
            </div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">TaskFlow</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              onClick={() => {
                resetForm()
                setShowForm(true)
              }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors shadow-lg shadow-indigo-500/20"
            >
              <Plus size={16} /> New Task
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Active" value={stats.active} />
          <StatCard label="Done" value={stats.completed} />
          <StatCard label="Overdue" value={stats.overdue} accent={stats.overdue > 0} />
        </div>

        {/* Search + Filters */}
        <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 p-3 mb-6 space-y-3 shadow-sm">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 focus:border-indigo-400"
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center text-sm">
            <Filter size={14} className="text-slate-400" />
            <FilterSelect value={filterStatus} onChange={setFilterStatus} options={[
              ['all', 'All status'], ['active', 'Active'], ['completed', 'Completed']
            ]} />
            <FilterSelect value={filterCategory} onChange={setFilterCategory} options={[
              ['all', 'All categories'], ...categories.map(c => [c, c])
            ]} />
            <FilterSelect value={filterPriority} onChange={setFilterPriority} options={[
              ['all', 'All priorities'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']
            ]} />
          </div>
        </div>

        {/* Task Form */}
        {showForm && (
          <form
            onSubmit={handleAddOrUpdate}
            className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-6 space-y-3 shadow-sm"
          >
            <input
              autoFocus
              value={formTitle}
              onChange={e => setFormTitle(e.target.value)}
              placeholder="Task title..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 focus:border-indigo-400"
            />
            <textarea
              value={formNotes}
              onChange={e => setFormNotes(e.target.value)}
              placeholder="Notes (optional)..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-500/30 focus:border-indigo-400 resize-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <Tag size={12} /> Category
                </label>
                <select
                  value={formCategory}
                  onChange={e => setFormCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  {categories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="flex gap-1 mt-1.5">
                  <input
                    value={newCategoryInput}
                    onChange={e => setNewCategoryInput(e.target.value)}
                    placeholder="New category"
                    className="flex-1 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={addCategory}
                    className="px-2 py-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-md text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <Flag size={12} /> Priority
                </label>
                <select
                  value={formPriority}
                  onChange={e => setFormPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <label className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1 mt-2">
                  <Calendar size={12} /> Due date
                </label>
                <input
                  type="date"
                  value={formDueDate}
                  onChange={e => setFormDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white shadow-lg shadow-indigo-500/20"
              >
                {editingId ? 'Save changes' : 'Add task'}
              </button>
            </div>
          </form>
        )}

        {/* Task list */}
        <div className="space-y-2">
          {filteredTasks.length === 0 && (
            <div className="text-center py-16 text-slate-400 dark:text-slate-500 text-sm">
              No tasks found. Add one to get started.
            </div>
          )}
          {filteredTasks.map(task => (
            <div
              key={task.id}
              className={`bg-white dark:bg-slate-800/60 rounded-xl border p-3.5 flex items-start gap-3 transition-colors shadow-sm ${
                task.completed
                  ? 'border-slate-100 dark:border-slate-800 opacity-60'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <button
                onClick={() => toggleComplete(task.id)}
                className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0"
              >
                {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} className="text-slate-300 dark:text-slate-600" />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`font-medium text-sm ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>
                    {task.title}
                  </span>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${PRIORITIES[task.priority].color}`}>
                    {PRIORITIES[task.priority].label}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 font-medium">
                    {task.category}
                  </span>
                  {task.dueDate && (
                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${
                      isOverdue(task)
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                    }`}>
                      <Calendar size={10} /> {task.dueDate}
                    </span>
                  )}
                </div>
                {task.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{task.notes}</p>
                )}
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => startEdit(task)}
                  className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-1.5 rounded-md hover:bg-rose-50 dark:hover:bg-rose-500/10 text-slate-400 hover:text-rose-500"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 p-3 text-center shadow-sm">
      <div className={`text-xl font-bold ${accent ? 'text-rose-500' : 'text-indigo-600 dark:text-indigo-400'}`}>{value}</div>
      <div className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{label}</div>
    </div>
  )
}

function FilterSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-600 text-xs bg-white dark:bg-slate-900"
    >
      {options.map(([val, label]) => (
        <option key={val} value={val}>{label}</option>
      ))}
    </select>
  )
}
