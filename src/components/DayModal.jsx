import { useState, useEffect } from 'react';
import { COLORS, uid, shiftFor } from '../utils';

export default function DayModal({ date, plans, setPlans, schedule, overrides, setOverrides, onClose }) {
  const [editId, setEditId] = useState(null), [draft, setDraft] = useState(''), [text, setText] = useState('');
  const mine = plans.filter(p => p.date === date);
  const [y, m, d] = date.split('-');
  const s = shiftFor(date, schedule, overrides), regular = shiftFor(date, schedule, {});
  const [wEdit, setWEdit] = useState(false), [t1, setT1] = useState('09:00'), [t2, setT2] = useState('18:00');
  const startEdit = () => { setT1(s ? s.start : schedule.start); setT2(s ? s.end : schedule.end); setWEdit(true); };
  const reset = () => setOverrides(o => { const n = { ...o }; delete n[date]; return n; });
  const saveShift = () => { if (!t1 || !t2 || t2 <= t1) return; setOverrides(o => ({ ...o, [date]: { start: t1, end: t2 } })); setWEdit(false); };
  const cancelShift = () => regular ? setOverrides(o => ({ ...o, [date]: { off: true } })) : reset();
  useEffect(() => { const h = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  const add = e => { e.preventDefault(); if (!text.trim()) return; setPlans(p => [...p, { id: uid(), text: text.trim(), date, color: COLORS[p.length % COLORS.length] }]); setText(''); };
  const save = id => { if (draft.trim()) setPlans(p => p.map(x => x.id === id ? { ...x, text: draft.trim() } : x)); setEditId(null); };
  return (
    <div className="ov" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
      <div className="mside">
        <h4><b>Этот день:</b> {d}.{m}.{y}</h4>
        {mine.length === 0 && <div className="empty">Планов пока нет</div>}
        {mine.map(p => <div key={p.id} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {editId === p.id ? <input className="inp" autoFocus value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && save(p.id)} /> : <div className="pitem" style={{ borderColor: p.color }}>{p.text}</div>}
          <div className="row">
            <button className="btn blue" onClick={() => editId === p.id ? save(p.id) : (setEditId(p.id), setDraft(p.text))}>{editId === p.id ? 'Сохранить' : 'Изменить'}</button>
            <button className="btn red" onClick={() => setPlans(a => a.filter(x => x.id !== p.id))}>Удалить</button>
          </div>
        </div>)}
      </div>
      <div className="mmain">
        <div className="work">
          <h4>{schedule.name || 'Работа'}</h4>
          {wEdit ? <>
            <div className="row">
              <input type="time" className="inp" value={t1} onChange={e => setT1(e.target.value)} />
              <input type="time" className="inp" value={t2} onChange={e => setT2(e.target.value)} />
            </div>
            <div className="row">
              <button type="button" className="btn blue" onClick={saveShift} disabled={!t1 || !t2 || t2 <= t1}>Сохранить</button>
              <button type="button" className="btn" onClick={() => setWEdit(false)}>Назад</button>
            </div>
          </> : <>
            <div className={'wstat ' + (s ? s.status : 'none')}>
              {!s ? 'Выходной — смены нет' : s.status === 'off' ? 'Смена отменена' : s.start + '–' + s.end + (s.status === 'changed' ? ' · изменена' : '')}
            </div>
            <div className="row">
              {(!s || s.status !== 'off') && <button type="button" className="btn blue" onClick={startEdit}>{s ? 'Изменить' : 'Добавить смену'}</button>}
              {s && s.status !== 'off' && <button type="button" className="btn red" onClick={cancelShift}>Отменить смену</button>}
              {overrides[date] && <button type="button" className="btn" onClick={reset}>Сбросить</button>}
            </div>
          </>}
        </div>
        <form className="addf" onSubmit={add}>
          <input className="inp" placeholder="Новый план на этот день.." value={text} onChange={e => setText(e.target.value)} />
          <button className="btn" style={{ background: 'var(--accent)', borderColor: 'var(--accent-l)' }}>Добавить план</button>
        </form>
      </div>
      <button className="close" onClick={onClose} aria-label="Закрыть">×</button>
    </div></div>
  );
}
