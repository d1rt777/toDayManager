import { useMemo } from 'react';
import { periodRange } from '../utils';

const DM = { day: '2-digit', month: '2-digit' };
const fmtDone = ms => new Date(ms).toLocaleString('ru-RU', { ...DM, hour: '2-digit', minute: '2-digit' });
const fmtDate = ms => new Date(ms).toLocaleDateString('ru-RU', DM);

function Block({ title, list, empty, ok, dateOf }) {
  return (
    <div className="slist">
      <h3>{title}<span className="cnt">{list.length}</span></h3>
      {list.length === 0
        ? <div className="empty" style={{ textAlign: 'left' }}>{empty}</div>
        : list.map(t => (
          <div className={'srow' + (ok ? ' ok' : '')} key={t.id}>
            <span className="sdot" />
            <span className="st" title={t.text}>{t.text}</span>
            <span className="sd">{dateOf(t)}</span>
          </div>
        ))}
    </div>
  );
}

export default function StatsLists({ tasks, filter }) {
  const { done, open } = useMemo(() => {
    const [from, to] = periodRange(filter);
    const done = tasks.filter(t => t.done && t.doneAt >= from && t.doneAt < to).sort((a, b) => b.doneAt - a.doneAt);
    // не выполнено: созданы в этом периоде и ещё открыты (старые задачи без даты создания показываем всегда)
    const open = tasks.filter(t => !t.done && (!t.createdAt || (t.createdAt >= from && t.createdAt < to))).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return { done, open };
  }, [tasks, filter]);
  return <>
    <Block title="Выполнено" list={done} ok empty="За этот период ничего не выполнено" dateOf={t => fmtDone(t.doneAt)} />
    <Block title="Не выполнено" list={open} empty="Невыполненных задач нет" dateOf={t => t.createdAt ? fmtDate(t.createdAt) : ''} />
  </>;
}
