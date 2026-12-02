export const JOB_COLORS = ['#3B63E8', '#E035E0', '#2FBF71', '#F2A93B', '#E5484D', '#14B8C4', '#8B5CF6', '#A3E635'];
export const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
export const HAPPY = ['этот день отлично подходит для задач', 'маленькие шаги тоже ведут вперёд', 'будущий ты скажет спасибо', 'одна задача за раз', 'у тебя всё получится'];
export const REPEATS = [['none', 'Не повторять'], ['day', 'Каждый день'], ['week', 'По дням недели'], ['month', 'Раз в месяц'], ['year', 'Раз в год']];
export const UNITS = { day: 'дн.', week: 'нед.', month: 'мес.', year: 'г.' };

export const dk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const uid = () => Math.random().toString(36).slice(2, 9);

const parse = key => key.split('-').map(Number);
const num = key => { const [y, m, d] = parse(key); return Date.UTC(y, m - 1, d) / 864e5; };
export const weekday = key => { const [y, m, d] = parse(key); return (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; };
const mod = (a, n) => ((a % n) + n) % n;
const ANCHOR = '2000-01-03'; // понедельник: точка отсчёта, если дата начала не задана
export const weekdayArr = key => Array.from({ length: 7 }, (_, i) => i === weekday(key || ANCHOR));

// Выпадает ли план на эту дату по правилу повтора
export const occursOn = (it, key) => {
  if (it.date && key < it.date) return false;
  if (it.until && key > it.until) return false;
  if (it.repeat === 'none') return key === it.date;
  const a = it.date || ANCHOR, every = Math.max(1, it.every || 1);
  if (it.repeat === 'day') return mod(num(key) - num(a), every) === 0;
  if (it.repeat === 'week') {
    const days = it.days && it.days.some(Boolean) ? it.days : weekdayArr(a);
    const weeks = Math.round(((num(key) - weekday(key)) - (num(a) - weekday(a))) / 7);
    return days[weekday(key)] && mod(weeks, every) === 0;
  }
  const [y, m, d] = parse(key), [ay, am, ad] = parse(a);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (it.repeat === 'month') return mod((y * 12 + m) - (ay * 12 + am), every) === 0 && d === Math.min(ad, last);
  if (it.repeat === 'year') return mod(y - ay, every) === 0 && m === am && d === Math.min(ad, last);
  return false;
};

// Состояние плана на дату: regular | changed (время изменено) | off (отменено) | null (в этот день нет)
export const shiftFor = (key, it, shifts) => {
  const base = { start: it.start, end: it.end };
  const o = shifts[it.id + ':' + key];
  if (!o) return occursOn(it, key) ? { ...base, status: 'regular' } : null;
  if (o.off) return { ...base, status: 'off' };
  return { start: o.start, end: o.end, status: 'changed' };
};

export const shiftsOn = (key, items, shifts) =>
  items.map(item => ({ item, shift: shiftFor(key, item, shifts) })).filter(x => x.shift)
    .sort((a, b) => (a.shift.start || '').localeCompare(b.shift.start || ''));

export const timeLabel = s => s.start && s.end ? s.start + '–' + s.end : 'весь день';

export const newItem = (o = {}) => {
  const date = o.date !== undefined ? o.date : dk(new Date());
  return { id: uid(), name: '', color: JOB_COLORS[0], date, repeat: 'none', every: 1, days: weekdayArr(date), start: '', end: '', until: '', ...o };
};

// Перенос старых данных (разовые планы + работы + самый первый график) в единый список планов
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
export const initItems = () => {
  const out = [];
  (read('todo.plans') || []).forEach(p => out.push(newItem({ id: p.id, name: p.text, color: p.color, date: p.date })));
  let jobs = read('todo.jobs');
  if (!jobs) { const sc = read('todo.schedule'); jobs = sc ? [{ id: 'job1', name: sc.name || 'Работа', color: JOB_COLORS[0], days: sc.days, start: sc.start, end: sc.end }] : []; }
  jobs.forEach(j => out.push(newItem({ id: j.id, name: j.name, color: j.color, date: '', repeat: 'week', days: j.days, start: j.start, end: j.end })));
  return out;
};
export const initShifts = () => {
  const ov = read('todo.overrides'), out = {};
  if (ov) Object.keys(ov).forEach(k => { out['job1:' + k] = ov[k]; });
  return out;
};

export const monthLabel = d => {
  const s = d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
  return s[0].toUpperCase() + s.slice(1);
};

// Границы периода статистики в мс: [от, до). Совпадают с интервалами графика
export const periodRange = (filter, now = new Date()) => {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  if (filter === 'day') return [new Date(y, m, d).getTime(), new Date(y, m, d + 1).getTime()];
  if (filter === 'week') return [new Date(y, m, d - 6).getTime(), new Date(y, m, d + 1).getTime()];
  if (filter === 'month') return [new Date(y, m, 1).getTime(), new Date(y, m + 1, 1).getTime()];
  return [new Date(y, 0, 1).getTime(), new Date(y + 1, 0, 1).getTime()];
};
export const periodLabel = filter => ({
  day: 'сегодня',
  week: 'последние 7 дней',
  month: monthLabel(new Date()).toLowerCase(),
  year: new Date().getFullYear() + ' год'
})[filter];
