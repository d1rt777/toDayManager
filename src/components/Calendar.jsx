import { WD, dk } from '../utils';

export default function Calendar({ month, plans, sel, onPick, shiftsOn }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const off = (first.getDay() + 6) % 7;
  const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const today = dk(new Date());
  const cells = [...Array(off).fill(null), ...Array.from({ length: n }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  return (
    <div className="cal"><div className="grid">
      {WD.map(w => <div key={w} className="wd">{w}</div>)}
      {cells.map((d, i) => {
        if (!d) return <div key={i} />;
        const k = dk(d), js = shiftsOn(k), colors = [...new Set(plans.filter(p => p.date === k).map(p => p.color))].slice(0, 4);
        return <button key={i} className={'day' + (k === today ? ' today' : '') + (k === sel ? ' sel' : '')} title={js.length ? js.map(x => (x.job.name || 'Без названия') + ': ' + (x.shift.status === 'off' ? 'отменено' : x.shift.start + '–' + x.shift.end)).join('\n') : undefined} onClick={() => onPick(k)}>
          {js.length > 0 && <span className="jdots">{js.map(x => <i key={x.job.id} className={'jd ' + x.shift.status} style={{ '--c': x.job.color }} />)}</span>}{d.getDate()}<span className="dots">{colors.map(c => <i key={c} style={{ background: c }} />)}</span>
        </button>;
      })}
    </div></div>
  );
}
