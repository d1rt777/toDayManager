import { WD, dk } from '../utils';

export default function Calendar({ month, plans, sel, onPick, shiftOf }) {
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
        const k = dk(d), s = shiftOf(k), colors = [...new Set(plans.filter(p => p.date === k).map(p => p.color))].slice(0, 4);
        return <button key={i} className={'day' + (k === today ? ' today' : '') + (k === sel ? ' sel' : '') + (s ? ' w-' + s.status : '')} title={s ? (s.status === 'off' ? 'Смена отменена' : s.start + '–' + s.end) : undefined} onClick={() => onPick(k)}>
          {d.getDate()}<span className="dots">{colors.map(c => <i key={c} style={{ background: c }} />)}</span>
        </button>;
      })}
    </div></div>
  );
}
