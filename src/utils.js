export const COLORS = ['#E035E0', '#3B63E8', '#2FBF71', '#F2A93B'];
export const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
export const HAPPY = ['этот день отлично подходит для задач', 'маленькие шаги тоже ведут вперёд', 'будущий ты скажет спасибо', 'одна задача за раз', 'у тебя всё получится'];
export const dk = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const uid = () => Math.random().toString(36).slice(2, 9);

export const seedTasks = () => {
  const now = Date.now(), D = 864e5;
  const open = ['Написать отчёт', 'Купить продукты', 'Записаться к стоматологу', 'Прочитать 20 страниц', 'Убрать на столе'].map(text => ({ id: uid(), text, done: false }));
  const done = [0, 0, 1, 1, 1, 2, 3, 3, 5, 6, 9, 12, 12, 20, 33, 40, 70].map((ago, i) => ({ id: uid(), text: 'Выполненная задача ' + (i + 1), done: true, doneAt: now - ago * D - i * 36e5 }));
  return [...open, ...done];
};
export const seedPlans = () => { const t = new Date(); return [{ id: uid(), text: 'Пример плана', date: dk(t), color: COLORS[0] }, { id: uid(), text: 'Подготовка к экзамену', date: dk(t), color: COLORS[1] }]; };

export const defaultSchedule = () => ({ name: 'Работа', days: [true, true, true, true, true, false, false], start: '09:00', end: '18:00' });

// Смена на дату: regular (по графику) | changed (изменена) | off (отменена) | null (выходной)
export const shiftFor = (key, schedule, overrides) => {
  const [y, m, d] = key.split('-').map(Number);
  const wd = (new Date(y, m - 1, d).getDay() + 6) % 7;
  const base = { start: schedule.start, end: schedule.end };
  const o = overrides[key];
  if (!o) return schedule.days[wd] ? { ...base, status: 'regular' } : null;
  if (o.off) return { ...base, status: 'off' };
  return { start: o.start, end: o.end, status: 'changed' };
};

export const monthLabel = d => {
  const s = d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '');
  return s[0].toUpperCase() + s.slice(1);
};
