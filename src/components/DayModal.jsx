import { useState, useEffect } from 'react';
import RepeatFields from './RepeatFields';
import Swatches from './Swatches';
import { JOB_COLORS, newItem, shiftFor, shiftsOn, occursOn, timeLabel } from '../utils';

const badTime = (a, b) => (a || b) && !(a && b && b > a);

export default function DayModal({ date, items, setItems, shifts, setShifts, onClose }) {
  const [editId, setEditId] = useState(null), [dName, setDName] = useState(''), [t1, setT1] = useState(''), [t2, setT2] = useState('');
  const [np, setNp] = useState(() => newItem({ date, color: JOB_COLORS[items.length % JOB_COLORS.length] }));
  const [y, m, d] = date.split('-');
  useEffect(() => { const h = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);

  const here = shiftsOn(date, items, shifts);
  const others = items.filter(i => i.repeat !== 'none' && !here.some(h => h.item.id === i.id) && (!i.until || date <= i.until) && (!i.date || date >= i.date));
  const keyOf = it => it.id + ':' + date;
  const patchNp = p => setNp(x => ({ ...x, ...p }));

  const add = e => {
    e.preventDefault();
    if (!np.name.trim() || badTime(np.start, np.end)) return;
    setItems(a => [...a, { ...np, name: np.name.trim() }]);
    setNp(newItem({ date, color: JOB_COLORS[(items.length + 1) % JOB_COLORS.length] }));
  };
  const startEdit = (it, s) => { setDName(it.name); setT1(s ? s.start : it.start); setT2(s ? s.end : it.end); setEditId(it.id); };
  const reset = it => setShifts(o => { const n = { ...o }; delete n[keyOf(it)]; return n; });
  const cancelShift = it => occursOn(it, date) ? setShifts(o => ({ ...o, [keyOf(it)]: { off: true } })) : reset(it);
  const saveEdit = it => {
    if (it.repeat === 'none') setItems(a => a.map(x => x.id === it.id ? { ...x, name: dName.trim() || x.name, start: t1, end: t2 } : x));
    else setShifts(o => ({ ...o, [keyOf(it)]: { start: t1, end: t2 } }));
    setEditId(null);
  };

  const card = (it, s) => {
    const once = it.repeat === 'none', editing = editId === it.id;
    const bad = once ? badTime(t1, t2) : !(t1 && t2 && t2 > t1);
    return (
      <div className="work" key={it.id} style={{ borderColor: it.color }}>
        <h4><i className="jc" style={{ background: it.color }} />{it.name || 'Без названия'}{!once && <em className="rp" title="Повторяется">↻</em>}</h4>
        {editing ? <>
          {once && <input className="inp" value={dName} onChange={e => setDName(e.target.value)} />}
          <div className="row">
            <input type="time" className="inp" value={t1} onChange={e => setT1(e.target.value)} />
            <input type="time" className="inp" value={t2} onChange={e => setT2(e.target.value)} />
          </div>
          <div className="row">
            <button type="button" className="btn blue" onClick={() => saveEdit(it)} disabled={bad}>Сохранить</button>
            <button type="button" className="btn" onClick={() => setEditId(null)}>Назад</button>
          </div>
        </> : <>
          <div className={'wstat ' + (s ? s.status : 'none')}>
            {!s ? 'В этот день нет' : s.status === 'off' ? 'Отменено на этот день' : timeLabel(s) + (s.status === 'changed' ? ' · изменено' : '')}
          </div>
          <div className="row">
            {once ? <>
              <button type="button" className="btn blue" onClick={() => startEdit(it, s)}>Изменить</button>
              <button type="button" className="btn red" onClick={() => setItems(a => a.filter(x => x.id !== it.id))}>Удалить</button>
            </> : <>
              {(!s || s.status !== 'off') && <button type="button" className="btn blue" onClick={() => startEdit(it, s)}>{s ? 'Изменить время' : 'Добавить на день'}</button>}
              {s && s.status !== 'off' && <button type="button" className="btn red" onClick={() => cancelShift(it)}>Отменить</button>}
              {shifts[keyOf(it)] && <button type="button" className="btn" onClick={() => reset(it)}>Сбросить</button>}
            </>}
          </div>
        </>}
      </div>
    );
  };

  return (
    <div className="ov" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
      <div className="mside">
        <h4><b>Этот день:</b> {d}.{m}.{y}</h4>
        {here.length === 0 && <div className="empty">Планов пока нет</div>}
        {here.map(({ item, shift }) => card(item, shift))}
        {others.length > 0 && <h4 className="sub">Не в этот день</h4>}
        {others.map(it => card(it, shiftFor(date, it, shifts)))}
      </div>

      <form className="mmain" onSubmit={add}>
        <h4 className="ft">Новый план</h4>
        <input className="inp" placeholder="Название плана.." value={np.name} onChange={e => patchNp({ name: e.target.value })} />
        <div className="row">
          <label className="tl">с<input type="time" className="inp" value={np.start} onChange={e => patchNp({ start: e.target.value })} /></label>
          <label className="tl">до<input type="time" className="inp" value={np.end} onChange={e => patchNp({ end: e.target.value })} /></label>
        </div>
        <RepeatFields item={np} onChange={patchNp} allowNone />
        <Swatches value={np.color} onChange={color => patchNp({ color })} />
        <button className="btn" style={{ background: 'var(--accent)', borderColor: 'var(--accent-l)' }} disabled={!np.name.trim() || badTime(np.start, np.end)}>Добавить план</button>
      </form>
      <button className="close" onClick={onClose} aria-label="Закрыть">×</button>
    </div></div>
  );
}
