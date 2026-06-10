import { useState, useMemo } from 'react';
import {
  format, addMonths, subMonths, startOfMonth, endOfMonth,
  eachDayOfInterval, isSameMonth, isSameDay, isToday,
  startOfWeek, endOfWeek, isBefore, startOfDay
} from 'date-fns';
import { Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useTasks } from './hooks/useTasks';
import './App.css';

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DAYS = ['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
const RELEVANCE_COLORS = { low: '#2dd881', medium: '#ffd166', high: '#ff8c42', urgent: '#ff5470' };

function App() {
  const [current, setCurrent] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const { tasks, loading, addTask, updateTask, completeTask, deleteTask } = useTasks();

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const startPad = startOfWeek(monthStart, { weekStartsOn: 0 });
  const endPad = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calDays = eachDayOfInterval({ start: startPad, end: endPad });

  const tasksByDate = useMemo(() => {
    const map = new Map();
    tasks.forEach(t => {
      const key = format(new Date(t.date), 'yyyy-MM-dd');
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    });
    return map;
  }, [tasks]);

  const selectedTasks = useMemo(() => {
    const key = format(selected, 'yyyy-MM-dd');
    const dayTasks = tasksByDate.get(key) || [];
    return dayTasks.sort((a, b) => {
      if (a.completedAt && !b.completedAt) return 1;
      if (!a.completedAt && b.completedAt) return -1;
      return 0;
    });
  }, [selected, tasksByDate]);

  const stats = useMemo(() => {
    const today = new Date();
    const todayKey = format(today, 'yyyy-MM-dd');
    const upcoming = tasks.filter(t => !t.completedAt && isBefore(startOfDay(new Date(t.date)), startOfDay(today))).length;
    const todayCount = (tasksByDate.get(todayKey) || []).filter(t => !t.completedAt).length;
    const completed = tasks.filter(t => t.completedAt).length;
    const urgent = tasks.filter(t => !t.completedAt && t.relevance === 'urgent').length;
    return { upcoming, todayCount, completed, urgent, total: tasks.length };
  }, [tasks, tasksByDate]);

  const openNew = () => { setEditing(null); setShowModal(true); };
  const openEdit = (task) => { setEditing(task); setShowModal(true); };

  const handleSubmit = async (data) => {
    if (editing) await updateTask(editing.id, data);
    else await addTask(data);
    setShowModal(false);
  };

  if (loading) {
    return (
      <div style={{ padding: 24, color: '#c7c9d4', background: '#0b0d14', minHeight: '100vh' }}>
        <h1 style={{ color: '#fff' }}>TaskFlow</h1>
        <p>Cargando tareas...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">TaskFlow</div>
        <div className="header-controls">
          <button className="nav-btn" onClick={() => setCurrent(subMonths(current, 1))}><ChevronLeft size={18} /></button>
          <span className="month-label">{MONTHS[current.getMonth()]} {current.getFullYear()}</span>
          <button className="nav-btn" onClick={() => setCurrent(addMonths(current, 1))}><ChevronRight size={18} /></button>
          <button className="today-btn" onClick={() => setCurrent(new Date())}>Hoy</button>
        </div>
      </header>

      <aside className="left-panel">
        <div className="panel">
          <h3>Resumen</h3>
          <div className="stat-grid">
            <div className="stat"><div className="num">{stats.todayCount}</div><div className="lbl">Hoy</div></div>
            <div className="stat"><div className="num">{stats.upcoming}</div><div className="lbl">Vencidas</div></div>
            <div className="stat"><div className="num">{stats.urgent}</div><div className="lbl">Urgentes</div></div>
            <div className="stat"><div className="num">{stats.completed}</div><div className="lbl">Completadas</div></div>
          </div>
        </div>

        <div className="panel">
          <h3>Tareas del día</h3>
          {selectedTasks.length === 0 && <div className="empty">Sin tareas para este día</div>}
          <ul className="task-list">
            {selectedTasks.map(t => (
              <li key={t.id} className={`task-item ${t.completedAt ? 'completed' : ''}`} onClick={() => openEdit(t)}>
                <div className={`task-dot ${t.relevance}`} />
                <div className="task-info">
                  <p className="task-title">{t.title}</p>
                  <p className="task-meta">{t.relevance} · {t.time ? t.time.slice(0,5) : ''}</p>
                </div>
                <button className={`task-check ${t.completedAt ? 'done' : ''}`} onClick={(e) => { e.stopPropagation(); completeTask(t.id); }} />
              </li>
            ))}
          </ul>
          <button className="btn" style={{ marginTop: 12 }} onClick={openNew}>+ Nueva tarea</button>
        </div>
      </aside>

      <section className="calendar-area">
        <div className="panel">
          <div className="cal-header">
            {DAYS.map(d => <div key={d}>{d}</div>)}
          </div>
          <div className="cal-grid">
            {calDays.map(day => {
              const key = format(day, 'yyyy-MM-dd');
              const dayTasks = tasksByDate.get(key) || [];
              const dots = [...new Set(dayTasks.map(t => t.relevance))];
              return (
                <div
                  key={day.toString()}
                  className={`day ${!isSameMonth(day, current) ? 'other' : ''} ${isToday(day) ? 'today' : ''} ${isSameDay(day, selected) ? 'selected' : ''}`}
                  onClick={() => setSelected(day)}
                >
                  <span className="num">{format(day, 'd')}</span>
                  <div className="dots">
                    {dots.map(d => <span key={d} className={`d ${d}`} style={{ background: RELEVANCE_COLORS[d] }} />)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <aside className="right-panel">
        <div className="panel">
          <h3>Relevancia</h3>
          {Object.entries({ Baja: 'low', Media: 'medium', Alta: 'high', Urgente: 'urgent' }).map(([label, key]) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '6px 0' }}>
              <span style={{ width: 10, height: 10, borderRadius: 9999, background: RELEVANCE_COLORS[key] }} />
              <span style={{ color: 'var(--text)', fontSize: 13, fontWeight: 600 }}>{label}</span>
              <span style={{ marginLeft: 'auto', color: 'var(--text-2)', fontSize: 12 }}>
                {(tasksByDate.get(format(selected, 'yyyy-MM-dd')) || []).filter(t => t.relevance === key).length}
              </span>
            </div>
          ))}
        </div>
      </aside>

      {showModal && (
        <TaskModal
          editing={editing}
          selectedDate={selected}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}

function TaskModal({ editing, selectedDate, onClose, onSubmit }) {
  const todayStr = format(selectedDate, 'yyyy-MM-dd');
  const [form, setForm] = useState({
    title: editing?.title || '',
    description: editing?.description || '',
    date: editing?.date || todayStr,
    time: editing?.time ? editing.time.slice(0, 5) : '09:00',
    relevance: editing?.relevance || 'medium',
  });

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onSubmit({
      ...form,
      date: new Date(form.date).toISOString(),
      time: form.time + ':00',
      relevance: form.relevance,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <h2>{editing ? 'Editar tarea' : 'Nueva tarea'}</h2>
          <button type="button" className="close-btn" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="form">
          <div className="field">
            <label>Título</label>
            <input value={form.title} onChange={set('title')} placeholder="Ej: Reunión de equipo" required />
          </div>
          <div className="field">
            <label>Descripción</label>
            <textarea value={form.description} onChange={set('description')} placeholder="Detalles opcionales..." />
          </div>
          <div className="field">
            <label>Fecha</label>
            <input type="date" value={form.date} onChange={set('date')} />
          </div>
          <div className="field">
            <label>Hora</label>
            <input type="time" value={form.time} onChange={set('time')} />
          </div>
          <div className="field">
            <label>Relevancia</label>
            <div className="relevance-options">
              {['low', 'medium', 'high', 'urgent'].map(r => (
                <button
                  key={r}
                  type="button"
                  className={`rel-opt ${form.relevance === r ? 'sel' : ''}`}
                  style={{ color: RELEVANCE_COLORS[r] }}
                  onClick={() => setForm(prev => ({ ...prev, relevance: r }))}
                >
                  {r === 'low' ? 'Baja' : r === 'medium' ? 'Media' : r === 'high' ? 'Alta' : 'Urgente'}
                </button>
              ))}
            </div>
          </div>
          <div className="form-actions">
            {editing && (
              <button type="button" className="btn btn-secondary" onClick={() => { deleteTask(editing.id); onClose(); }}>
                Eliminar
              </button>
            )}
            <button type="submit" className="btn">{editing ? 'Guardar' : 'Crear'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default App;
