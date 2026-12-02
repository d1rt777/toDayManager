export const COLORS = ['#E035E0', '#3B63E8', '#2FBF71', '#F2A93B'];
export const JOB_COLORS = ['#3B63E8', '#E035E0', '#2FBF71', '#F2A93B', '#E5484D', '#14B8C4', '#8B5CF6', '#A3E635'];
export const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
export const HAPPY = ['этот день отлично подходит для задач', 'маленькие шаги тоже ведут вперёд', 'будущий ты скажет спасибо', 'одна задача за раз', 'у тебя всё получится'];
export const dk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const uid = () => Math.random().toString(36).slice(2, 9);

// Статус работы/плана на дату: regular (по графику) | changed (время изменено) | off (отменено) | null (в этот день нет)
export const shiftFor = (key, job, shifts) => {
  const [y, m, d] = key.split('-').map(Number);
  const wd = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const base = { start: job.start, end: job.end };
  const o = shifts[job.id + ':' + key];
  if (!o) return job.days[wd] ? { ...base, status: 'regular' } : null;
  if (o.off) return { ...base, status: 'off' };
  return { start: o.start, end: o.end, status: 'changed' };
};

export const shiftsOn = (key, jobs, shifts) =>
  jobs.map(job => ({ job, shift: shiftFor(key, job, shifts) })).filter(x => x.shift);

// Перенос старого единственного графика (todo.schedule) в список работ
const legacy = () => {
  try {
    const sc = JSON.parse(localStorage.getItem('todo.schedule'));
    if (!sc) return null;
    const id = 'job1', shifts = {};
    const ov = JSON.parse(localStorage.getItem('todo.overrides')) || {};
    Object.keys(ov).forEach(k => { shifts[id + ':' + k] = ov[k]; });
    return { jobs: [{ id, name: sc.name || 'Работа', color: JOB_COLORS[0], days: sc.days, start: sc.start, end: sc.end }], shifts };
  } catch (e) { return null; }
};
export const initJobs = () => { const m = legacy(); return m ? m.jobs : []; };
export const initShifts = () => { const m = legacy(); return m ? m.shifts : {}; };

export const monthLabel = d => {
  const s = d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
  return s[0].toUpperCase() + s.slice(1);
};
