import { JOB_COLORS } from '../utils';

export default function Swatches({ value, onChange }) {
  return (
    <div className="sw">
      {JOB_COLORS.map(c => <button key={c} type="button" className={value.toLowerCase() === c.toLowerCase() ? 'on' : ''} style={{ background: c }} onClick={() => onChange(c)} aria-label={'Цвет ' + c} />)}
      <input type="color" value={value} onChange={e => onChange(e.target.value)} aria-label="Свой цвет" title="Свой цвет" />
    </div>
  );
}
