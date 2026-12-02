import { WD, REPEATS, UNITS, weekdayArr } from '../utils';

export default function RepeatFields({ item, onChange, allowNone = false, showDate = false }) {
  const toggleDay = i => onChange({ days: item.days.map((v, j) => j === i ? !v : v) });
  const setRepeat = v => {
    const patch = { repeat: v };
    if (v === 'week' && !item.days.some(Boolean)) patch.days = weekdayArr(item.date);
    onChange(patch);
  };
  const rec = item.repeat !== 'none';
  return (
    <div className="rep">
      <div className="row">
        <label className="tl">Повтор
          <select className="inp" value={item.repeat} onChange={e => setRepeat(e.target.value)}>
            {REPEATS.filter(([v]) => allowNone || v !== 'none').map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        {rec && <label className="tl fix">Интервал
          <span className="ev">
            <input type="number" min="1" max="99" className="inp" value={item.every} onChange={e => onChange({ every: Math.max(1, Math.min(99, parseInt(e.target.value) || 1)) })} />
            <b>{UNITS[item.repeat]}</b>
          </span>
        </label>}
      </div>
      {item.repeat === 'week' && <div className="wdays">
        {WD.map((w, i) => <button key={w} type="button" className={item.days[i] ? 'on' : ''} onClick={() => toggleDay(i)}>{w}</button>)}
      </div>}
      {(showDate || rec) && <div className="row dates">
        {showDate && <label className="tl">Начало<input type="date" className="inp" value={item.date} onChange={e => onChange({ date: e.target.value })} /></label>}
        {rec && <label className="tl">Конец (необязательно)<input type="date" className="inp" value={item.until} onChange={e => onChange({ until: e.target.value })} /></label>}
      </div>}
    </div>
  );
}
