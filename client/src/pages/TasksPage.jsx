import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../AuthContext';
import TaskForm from '../components/TaskForm';
import TaskCard from '../components/TaskCard';

export default function TasksPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError('');
    try {
      const data = await api.getTasks();
      setTasks(data.tasks);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(task) {
    setError('');
    try {
      const data = await api.createTask(task);
      setTasks((prev) => [data.task, ...prev]);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateStatus(id, status) {
    setError('');
    try {
      const data = await api.updateTask(id, { status });
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Tasks</h1>
          <p>Signed in as {user?.email}</p>
        </div>
        <button className="secondary" onClick={logout}>Log out</button>
      </header>

      {error && <p className="error-text">{error}</p>}

      <TaskForm onCreate={handleCreate} />

      {loading ? (
        <p>Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="empty-state">No tasks yet. Add one above to get started.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onUpdateStatus={handleUpdateStatus} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </div>
  );
}
