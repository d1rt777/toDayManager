import { WD, dk, timeLabel } from '../utils';

export default function Calendar({ month, sel, onPick, shiftsOn }) {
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
        const k = dk(d), list = shiftsOn(k);
        const title = list.map(x => (x.item.name || 'Без названия') + ': ' + (x.shift.status === 'off' ? 'отменено' : timeLabel(x.shift))).join('\n');
        return <button key={i} className={'day' + (k === today ? ' today' : '') + (k === sel ? ' sel' : '')} title={title || undefined} onClick={() => onPick(k)}>
          {list.length > 0 && <span className="jdots">{list.slice(0, 4).map(x => <i key={x.item.id} className={'jd ' + x.shift.status} style={{ '--c': x.item.color }} />)}</span>}
          {d.getDate()}
        </button>;
      })}
    </div></div>
  );
}
