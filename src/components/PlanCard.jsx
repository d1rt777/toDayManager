import RepeatFields from './RepeatFields';
import Swatches from './Swatches';

export default function PlanCard({ item, onChange, onDelete }) {
  const remove = () => { if (window.confirm('Удалить «' + (item.name || 'Без названия') + '»?')) onDelete(); };
  return (
    <div className="job">
      <div className="jobhd">
        <span className="jc" style={{ background: item.color }} />
        <input className="inp" placeholder="Название (например, Офис, Спортзал)" value={item.name} onChange={e => onChange({ name: e.target.value })} />
        <button type="button" className="x" onClick={remove} aria-label="Удалить">×</button>
      </div>
      <RepeatFields item={item} onChange={onChange} showDate />
      <div className="row">
        <label className="tl">с<input type="time" className="inp" value={item.start} onChange={e => onChange({ start: e.target.value })} /></label>
        <label className="tl">до<input type="time" className="inp" value={item.end} onChange={e => onChange({ end: e.target.value })} /></label>
      </div>
      <div className="hint">Время можно не указывать: тогда план будет на весь день.</div>
      <Swatches value={item.color} onChange={color => onChange({ color })} />
    </div>
  );
}
