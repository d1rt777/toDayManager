import { useState, useEffect } from 'react';
import Calendar from './components/Calendar';
import Chart from './components/Chart';
import DayModal from './components/DayModal';
import JobCard from './components/JobCard';
import { Icon } from './components/Icons';
import { useStore } from './hooks/useStore';
import { COLORS, JOB_COLORS, HAPPY, monthLabel, dk, uid, shiftsOn, initJobs, initShifts } from './utils';

export default function App() {
  const [tasks, setTasks] = useStore('todo.tasks', () => []);
  const [plans, setPlans] = useStore('todo.plans', () => []);
  const [accent, setAccent] = useStore('todo.accent', () => 0);
  const [jobs, setJobs] = useStore('todo.jobs', initJobs);
  const [shifts, setShifts] = useStore('todo.shifts', initShifts);
  const [tab, setTab] = useState('cal'), [filter, setFilter] = useState('month');
  const [month, setMonth] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); });
  const [sel, setSel] = useState(dk(new Date())), [modal, setModal] = useState(false);
  const [q, setQ] = useState(''), [text, setText] = useState(''), [hi, setHi] = useState(0);
  const ACC = [['#244BB0', '#4267C2'], ['#7A2BC9', '#9B5BE0'], ['#1F8F5A', '#3DB87D'], ['#C46A1A', '#E58B3A']];
  useEffect(() => { const r = document.documentElement.style; r.setProperty('--accent', ACC[accent][0]); r.setProperty('--accent-l', ACC[accent][1]); }, [accent]);

  const open = tasks.filter(t => !t.done && t.text.toLowerCase().includes(q.toLowerCase()));
  const ready = tasks.filter(t => t.done).sort((a, b) => b.doneAt - a.doneAt).slice(0, 30);
  const toggle = id => setTasks(a => a.map(t => t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? Date.now() : undefined } : t));
  const del = id => setTasks(a => a.filter(t => t.id !== id));
  const create = e => { e.preventDefault(); if (!text.trim()) return; setTasks(a => [{ id: uid(), text: text.trim(), done: false }, ...a]); setText(''); };
  const addTo = () => { if (!text.trim()) return; setPlans(p => [...p, { id: uid(), text: text.trim(), date: sel, color: COLORS[p.length % COLORS.length] }]); setText(''); };
  const selPlans = plans.filter(p => p.date === sel);
  const selShifts = shiftsOn(sel, jobs, shifts);
  const addJob = () => setJobs(a => [...a, { id: uid(), name: '', color: JOB_COLORS[a.length % JOB_COLORS.length], days: [true, true, true, true, true, false, false], start: '09:00', end: '18:00' }]);
  const deleteJob = id => { setJobs(a => a.filter(j => j.id !== id)); setShifts(o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith(id + ':')))); };
  const isToday = sel === dk(new Date());
  const shift = n => setMonth(m => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const Row = ({ t }) => <div className="task">
    <label className="rc"><input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /><span className="mark" /><span className="tt">{t.text}</span></label>
    <button className="x" onClick={() => del(t.id)} aria-label="Удалить задачу">×</button>
  </div>;

  return (
    <main>
      <section className="left">
        <div className="screen">
          {tab === 'cal' && <>
            <Calendar month={month} plans={plans} sel={sel} shiftsOn={k => shiftsOn(k, jobs, shifts)} onPick={k => { setSel(k); setModal(true); }} />
            <div className="mnav"><button onClick={() => shift(-1)} aria-label="Предыдущий месяц">‹</button>{monthLabel(month)}<button onClick={() => shift(1)} aria-label="Следующий месяц">›</button></div>
            <div className="plans">
              <h3>{isToday ? 'Планы на сегодня' : 'Планы на ' + sel.split('-').reverse().join('.')}</h3>
              {selShifts.map(({ job, shift }) => <div key={job.id} className={'shift ' + shift.status}><i style={{ background: job.color }} />{job.name || 'Без названия'}: {shift.status === 'off' ? 'отменено' : shift.start + '–' + shift.end}{shift.status === 'changed' ? ' (изменено)' : ''}</div>)}
              {selPlans.length === 0 && <div className="empty">Ничего не запланировано</div>}
              {selPlans.map(p => <div className="plan" key={p.id}><span className="c" style={{ background: p.color }} />{p.text}</div>)}
            </div>
          </>}
          {tab === 'stats' && <>
            <div className="chart"><Chart filter={filter} tasks={tasks} /></div>
            <div className="filter"><h3>Фильтр</h3>
              <div className="fopts">{[['day', 'день'], ['week', 'неделя'], ['month', 'месяц'], ['year', 'год']].map(([f, l]) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{l}</button>)}</div>
            </div>
          </>}
          {tab === 'set' && <div className="set">
            <h3>Акцентный цвет</h3>
            <div className="sw">{ACC.map((c, i) => <button key={i} className={accent === i ? 'on' : ''} style={{ background: c[0] }} onClick={() => setAccent(i)} aria-label={'Акцент ' + (i + 1)} />)}</div>
            <h3>Работа и постоянные планы</h3>
            {jobs.length === 0 && <div className="empty" style={{ textAlign: 'left' }}>Пока ничего нет. Добавьте работу или постоянный план: они появятся в календаре цветным кружком в углу дня.</div>}
            {jobs.map(j => <JobCard key={j.id} job={j} onChange={patch => setJobs(a => a.map(x => x.id === j.id ? { ...x, ...patch } : x))} onDelete={() => deleteJob(j.id)} />)}
            <button className="btn blue" onClick={addJob}>+ Добавить работу / постоянный план</button>
          </div>}
        </div>
        <nav className="nav">
          {[['cal', Icon.cal], ['stats', Icon.stats], ['set', Icon.gear]].map(([k, ic]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)} aria-label={{ cal: 'Календарь', stats: 'Статистика', set: 'Настройки' }[k]}>{ic}</button>)}
        </nav>
      </section>

      <section className="right">
        <div className="top">
          <div className="tasks">
            <div className="hd"><h3>Задачи</h3><input className="search" type="text" value={q} onChange={e => setQ(e.target.value)} aria-label="Поиск задач" /></div>
            <div className="list">{open.length === 0 && <div className="empty">Задач нет</div>}{open.map(t => <Row key={t.id} t={t} />)}</div>
          </div>
          <div className="ready">
            <div className="hd"><h3>Готово</h3></div>
            <div className="list">{ready.map(t => <Row key={t.id} t={t} />)}</div>
          </div>
        </div>
        <div className="bottom">
          <div className="fh">
            <h3>Создать задачи</h3>
            <div className="happy">
              <button type="button" onClick={() => setHi(i => (i + 1) % HAPPY.length)} aria-label="Другая фраза"><svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41m-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9" /><path fillRule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5 5 0 0 0 8 3M3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9z" /></svg></button>
              <span>{HAPPY[hi]}</span>
            </div>
          </div>
          <form className="create" onSubmit={create}>
            <textarea placeholder="введите текст.." value={text} onChange={e => setText(e.target.value)} />
            <div className="btns">
              <button type="button" onClick={addTo} title={'Добавить планом на ' + sel}>Добавить в план</button>
              <button type="submit">Создать</button>
            </div>
          </form>
        </div>
      </section>
      {modal && <DayModal date={sel} plans={plans} setPlans={setPlans} jobs={jobs} shifts={shifts} setShifts={setShifts} onClose={() => setModal(false)} />}
    </main>
  );
}
