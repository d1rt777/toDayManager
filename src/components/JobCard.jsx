import { WD, JOB_COLORS } from '../utils';

export default function JobCard({ job, onChange, onDelete }) {
  const toggleDay = i => onChange({ days: job.days.map((v, j) => j === i ? !v : v) });
  const remove = () => { if (window.confirm('Удалить «' + (job.name || 'Без названия') + '»?')) onDelete(); };
  return (
    <div className="job">
      <div className="jobhd">
        <span className="jc" style={{ background: job.color }} />
        <input className="inp" placeholder="Название (например, Офис, Спортзал)" value={job.name} onChange={e => onChange({ name: e.target.value })} />
        <button type="button" className="x" onClick={remove} aria-label="Удалить">×</button>
      </div>
      <div className="wdays">
        {WD.map((w, i) => <button key={w} type="button" className={job.days[i] ? 'on' : ''} onClick={() => toggleDay(i)}>{w}</button>)}
      </div>
      <div className="row">
        <label className="tl">с<input type="time" className="inp" value={job.start} onChange={e => onChange({ start: e.target.value })} /></label>
        <label className="tl">до<input type="time" className="inp" value={job.end} onChange={e => onChange({ end: e.target.value })} /></label>
      </div>
      <div className="sw">
        {JOB_COLORS.map(c => <button key={c} type="button" className={job.color.toLowerCase() === c.toLowerCase() ? 'on' : ''} style={{ background: c }} onClick={() => onChange({ color: c })} aria-label={'Цвет ' + c} />)}
        <input type="color" value={job.color} onChange={e => onChange({ color: e.target.value })} aria-label="Свой цвет" title="Свой цвет" />
      </div>
    </div>
  );
}
