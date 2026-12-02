import { useState, useEffect } from 'react';
import { COLORS, uid, shiftFor } from '../utils';

export default function DayModal({ date, plans, setPlans, jobs, shifts, setShifts, onClose }) {
  const [editId, setEditId] = useState(null), [draft, setDraft] = useState(''), [text, setText] = useState('');
  const [editJob, setEditJob] = useState(null), [t1, setT1] = useState('09:00'), [t2, setT2] = useState('18:00');
  const mine = plans.filter(p => p.date === date);
  const [y, m, d] = date.split('-');
  useEffect(() => { const h = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);

  const add = e => { e.preventDefault(); if (!text.trim()) return; setPlans(p => [...p, { id: uid(), text: text.trim(), date, color: COLORS[p.length % COLORS.length] }]); setText(''); };
  const save = id => { if (draft.trim()) setPlans(p => p.map(x => x.id === id ? { ...x, text: draft.trim() } : x)); setEditId(null); };

  const keyOf = j => j.id + ':' + date;
  const startEdit = (j, s) => { setT1(s ? s.start : j.start); setT2(s ? s.end : j.end); setEditJob(j.id); };
  const reset = j => setShifts(o => { const n = { ...o }; delete n[keyOf(j)]; return n; });
  const saveShift = j => { if (!t1 || !t2 || t2 <= t1) return; setShifts(o => ({ ...o, [keyOf(j)]: { start: t1, end: t2 } })); setEditJob(null); };
  const cancelShift = j => shiftFor(date, j, {}) ? setShifts(o => ({ ...o, [keyOf(j)]: { off: true } })) : reset(j);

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
        <form className="addf" onSubmit={add}>
          <input className="inp" placeholder="Новый план на этот день.." value={text} onChange={e => setText(e.target.value)} />
          <button className="btn" style={{ background: 'var(--accent)', borderColor: 'var(--accent-l)' }}>Добавить план</button>
        </form>
        {jobs.map(j => {
          const s = shiftFor(date, j, shifts), editing = editJob === j.id;
          return (
            <div className="work" key={j.id} style={{ borderColor: j.color }}>
              <h4><i className="jc" style={{ background: j.color }} />{j.name || 'Без названия'}</h4>
              {editing ? <>
                <div className="row">
                  <input type="time" className="inp" value={t1} onChange={e => setT1(e.target.value)} />
                  <input type="time" className="inp" value={t2} onChange={e => setT2(e.target.value)} />
                </div>
                <div className="row">
                  <button type="button" className="btn blue" onClick={() => saveShift(j)} disabled={!t1 || !t2 || t2 <= t1}>Сохранить</button>
                  <button type="button" className="btn" onClick={() => setEditJob(null)}>Назад</button>
                </div>
              </> : <>
                <div className={'wstat ' + (s ? s.status : 'none')}>
                  {!s ? 'В этот день нет' : s.status === 'off' ? 'Отменено на этот день' : s.start + '–' + s.end + (s.status === 'changed' ? ' · изменено' : '')}
                </div>
                <div className="row">
                  {(!s || s.status !== 'off') && <button type="button" className="btn blue" onClick={() => startEdit(j, s)}>{s ? 'Изменить время' : 'Добавить на день'}</button>}
                  {s && s.status !== 'off' && <button type="button" className="btn red" onClick={() => cancelShift(j)}>Отменить</button>}
                  {shifts[keyOf(j)] && <button type="button" className="btn" onClick={() => reset(j)}>Сбросить</button>}
                </div>
              </>}
            </div>
          );
        })}
      </div>
      <button className="close" onClick={onClose} aria-label="Закрыть">×</button>
    </div></div>
  );
}
