import { useState, useEffect } from 'react';
import Calendar from './components/Calendar';
import Chart from './components/Chart';
import DayModal from './components/DayModal';
import PlanCard from './components/PlanCard';
import StatsLists from './components/StatsLists';
import { Icon } from './components/Icons';
import { useStore } from './hooks/useStore';
import { useMedia } from './hooks/useMedia';
import { JOB_COLORS, HAPPY, monthLabel, dk, uid, shiftsOn, timeLabel, newItem, initItems, initShifts, periodLabel } from './utils';

const ALL = ['cal', 'tasks', 'stats', 'set'];
const NAV = { cal: Icon.cal, tasks: Icon.tasks, stats: Icon.stats, set: Icon.gear };
const LABELS = { cal: 'Календарь', tasks: 'Задачи', stats: 'Статистика', set: 'Настройки' };

export default function App() {
  const [tasks, setTasks] = useStore('todo.tasks', () => []);
  const [items, setItems] = useStore('todo.items', initItems);
  const [accent, setAccent] = useStore('todo.accent', () => 0);
  const [shifts, setShifts] = useStore('todo.shifts', initShifts);
  const [tab, setTab] = useState('cal'), [dir, setDir] = useState(1), [filter, setFilter] = useState('month');
  const mobile = useMedia('(max-width: 860px)');
  const tabs = mobile ? ALL : ALL.filter(t => t !== 'tasks');
  const cur = tabs.includes(tab) ? tab : 'cal';
  const [month, setMonth] = useState(() => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), 1); });
  const [sel, setSel] = useState(dk(new Date())), [modal, setModal] = useState(false);
  const [q, setQ] = useState(''), [text, setText] = useState(''), [hi, setHi] = useState(0);
  const ACC = [['#244BB0', '#4267C2'], ['#7A2BC9', '#9B5BE0'], ['#1F8F5A', '#3DB87D'], ['#C46A1A', '#E58B3A']];
  useEffect(() => { const r = document.documentElement.style; r.setProperty('--accent', ACC[accent][0]); r.setProperty('--accent-l', ACC[accent][1]); }, [accent]);

  const open = tasks.filter(t => !t.done && t.text.toLowerCase().includes(q.toLowerCase()));
  const ready = tasks.filter(t => t.done).sort((a, b) => b.doneAt - a.doneAt).slice(0, 30);
  const toggle = id => setTasks(a => a.map(t => t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? Date.now() : undefined } : t));
  const del = id => setTasks(a => a.filter(t => t.id !== id));
  const create = e => { e.preventDefault(); if (!text.trim()) return; setTasks(a => [{ id: uid(), text: text.trim(), done: false, createdAt: Date.now() }, ...a]); setText(''); };
  const addTo = () => { if (!text.trim()) return; setItems(a => [...a, newItem({ name: text.trim(), date: sel, color: JOB_COLORS[a.length % JOB_COLORS.length] })]); setText(''); };
  const selShifts = shiftsOn(sel, items, shifts);
  const recurring = items.filter(i => i.repeat !== 'none');
  const addRecurring = () => setItems(a => [...a, newItem({ color: JOB_COLORS[a.length % JOB_COLORS.length], repeat: 'week', days: [true, true, true, true, true, false, false], start: '09:00', end: '18:00' })]);
  const deleteItem = id => { setItems(a => a.filter(x => x.id !== id)); setShifts(o => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith(id + ':')))); };
  const go = k => { setDir(tabs.indexOf(k) >= tabs.indexOf(cur) ? 1 : -1); setTab(k); };
  const isToday = sel === dk(new Date());
  const shift = n => setMonth(m => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const Row = ({ t }) => <div className="task">
    <label className="rc"><input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /><span className="mark" /><span className="tt">{t.text}</span></label>
    <button className="x" onClick={() => del(t.id)} aria-label="Удалить задачу">×</button>
  </div>;

  const navEl = (
    <nav className={'nav' + (mobile ? ' mobile' : '')}>
      <span className="ind" style={{ '--i': tabs.indexOf(cur) }} />
      {tabs.map(k => <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(k)} aria-label={LABELS[k]}>{NAV[k]}</button>)}
    </nav>
  );

  return (
    <main>
      {(!mobile || cur !== 'tasks') && <section className="left">
        <div className={'screen ' + (dir > 0 ? 'in-r' : 'in-l')} key={cur}>
          {cur === 'cal' && <>
            <Calendar month={month} sel={sel} shiftsOn={k => shiftsOn(k, items, shifts)} onPick={k => { setSel(k); setModal(true); }} />
            <div className="mnav"><button onClick={() => shift(-1)} aria-label="Предыдущий месяц">‹</button>{monthLabel(month)}<button onClick={() => shift(1)} aria-label="Следующий месяц">›</button></div>
            <div className="plans">
              <h3>{isToday ? 'Планы на сегодня' : 'Планы на ' + sel.split('-').reverse().join('.')}</h3>
              {selShifts.length === 0 && <div className="empty">Ничего не запланировано</div>}
              {selShifts.map(({ item, shift: sh }) => <div key={item.id} className={'shift ' + sh.status}><i style={{ background: item.color }} /><span>{item.name || 'Без названия'}</span><em>{sh.status === 'off' ? 'отменено' : timeLabel(sh) + (sh.status === 'changed' ? ' (изменено)' : '')}</em></div>)}
            </div>
          </>}
          {cur === 'stats' && <>
            <div className="chart"><Chart filter={filter} tasks={tasks} /></div>
            <div className="filter"><h3>Фильтр</h3>
              <div className="fopts">{[['day', 'день'], ['week', 'неделя'], ['month', 'месяц'], ['year', 'год']].map(([f, l]) => <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>{l}</button>)}</div>
              <div className="plabel">{periodLabel(filter)}</div>
            </div>
          <StatsLists tasks={tasks} filter={filter} />
          </>}
          {cur === 'set' && <div className="set">
            <h3>Акцентный цвет</h3>
            <div className="sw">{ACC.map((c, i) => <button key={i} className={accent === i ? 'on' : ''} style={{ background: c[0] }} onClick={() => setAccent(i)} aria-label={'Акцент ' + (i + 1)} />)}</div>
            <h3>Работа и постоянные планы</h3>
            {recurring.length === 0 && <div className="empty" style={{ textAlign: 'left' }}>Пока ничего нет. Добавьте работу или постоянный план: он появится в календаре цветным кружком в углу дня.</div>}
            {recurring.map(it => <PlanCard key={it.id} item={it} onChange={patch => setItems(a => a.map(x => x.id === it.id ? { ...x, ...patch } : x))} onDelete={() => deleteItem(it.id)} />)}
            <button className="btn blue" onClick={addRecurring}>+ Добавить работу / постоянный план</button>
          </div>}
        </div>
        {!mobile && navEl}
      </section>}

      {(!mobile || cur === 'tasks') && <section className={'right' + (mobile ? (dir > 0 ? ' in-r' : ' in-l') : '')}>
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
      </section>}
      {mobile && navEl}
      {modal && <DayModal date={sel} items={items} setItems={setItems} shifts={shifts} setShifts={setShifts} onClose={() => setModal(false)} />}
    </main>
  );
}
