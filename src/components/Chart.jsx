import { useMemo } from 'react';
import { WD, dk } from '../utils';

export default function Chart({ filter, tasks }) {
  const { labels, vals } = useMemo(() => {
    const now = new Date(), done = tasks.filter(t => t.done && t.doneAt).map(t => new Date(t.doneAt));
    let labels = [], test = [];
    if (filter === 'day') { for (let h = 0; h < 24; h += 4) { labels.push(h + 'ч'); test.push(d => dk(d) === dk(now) && d.getHours() >= h && d.getHours() < h + 4); } }
    else if (filter === 'week') { for (let i = 6; i >= 0; i--) { const x = new Date(now); x.setDate(now.getDate() - i); labels.push(WD[(x.getDay() + 6) % 7]); test.push(d => dk(d) === dk(x)); } }
    else if (filter === 'month') { const n = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(); for (let i = 1; i <= n; i++) { labels.push(i % 5 === 1 ? String(i) : ''); test.push(d => d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === i); } }
    else { for (let m = 0; m < 12; m++) { labels.push(String(m + 1)); test.push(d => d.getFullYear() === now.getFullYear() && d.getMonth() === m); } }
    return { labels, vals: test.map(f => done.filter(f).length) };
  }, [filter, tasks]);
  const W = 600, H = 250, L = 40, B = 28, T = 14, R = 20;
  const max = Math.max(4, Math.ceil(Math.max(...vals) / 4) * 4);
  const X = i => L + (vals.length === 1 ? 0 : i * (W - L - R) / (vals.length - 1));
  const Y = v => T + (H - T - B) * (1 - v / max);
  const pts = vals.map((v, i) => [X(i), Y(v)]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const mx = (pts[i - 1][0] + pts[i][0]) / 2; d += ` C${mx},${pts[i - 1][1]} ${mx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`; }
  const area = `${d} L${pts[pts.length - 1][0]},${H - B} L${pts[0][0]},${H - B} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="График выполненных задач">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--accent-l)" stopOpacity=".55" /><stop offset="1" stopColor="var(--accent-l)" stopOpacity="0" /></linearGradient></defs>
      {[0, 1, 2, 3, 4].map(i => { const v = max / 4 * i; return <g key={i}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="#1c2230" /><text x={L - 8} y={Y(v) + 4} fill="#49536a" fontSize="10" textAnchor="end">{v}</text></g>; })}
      <path d={area} fill="url(#g)" /><path d={d} fill="none" stroke="var(--accent-l)" strokeWidth="2" />
      {labels.map((l, i) => <text key={i} x={X(i)} y={H - 8} fill="#49536a" fontSize="10" textAnchor="middle">{l}</text>)}
    </svg>
  );
}
