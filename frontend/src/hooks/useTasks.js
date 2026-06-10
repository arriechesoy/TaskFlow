import { useState, useEffect, useCallback } from 'react';
import { taskApi } from '../lib/api';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskApi.getAll();
      setTasks(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const addTask = async (data) => {
    const created = await taskApi.create(data);
    setTasks(prev => [...prev, created]);
    return created;
  };

  const updateTask = async (id, data) => {
    await taskApi.update(id, data);
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...data } : t)));
  };

  const completeTask = async (id) => {
    await taskApi.complete(id);
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: 'completed', completedAt: new Date().toISOString() } : t)));
  };

  const deleteTask = async (id) => {
    await taskApi.remove(id);
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return { tasks, loading, refresh, addTask, updateTask, completeTask, deleteTask };
}
