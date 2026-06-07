const STATUS_LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export default function TaskCard({ task, onUpdateStatus, onDelete }) {
  return (
    <li className="task-card">
      <div className="task-card-top">
        <div>
          <div className={`task-title ${task.status === 'done' ? 'done' : ''}`}>{task.title}</div>
          {task.description && <div className="task-meta">{task.description}</div>}
        </div>
        <span className={`status-badge status-${task.status}`}>{STATUS_LABELS[task.status]}</span>
      </div>
      <div className="task-meta">
        {task.due_date && <span>Due {new Date(task.due_date).toLocaleDateString()}</span>}
        <span>Updated {new Date(task.updated_at).toLocaleString()}</span>
      </div>
      <div className="task-actions">
        {Object.entries(STATUS_LABELS)
          .filter(([value]) => value !== task.status)
          .map(([value, label]) => (
            <button key={value} className="secondary" onClick={() => onUpdateStatus(task.id, value)}>
              Mark {label.toLowerCase()}
            </button>
          ))}
        <button className="danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </li>
  );
}
