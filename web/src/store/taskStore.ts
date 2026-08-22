import { create } from 'zustand';
import axios from 'axios';
import { Task, CreateTaskDTO } from '../types/task';

const getApiBaseUrl = () => {
  try {
    return (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
  } catch (e) {
    return 'http://localhost:5000/api';
  }
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 10000,
});

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  activeAlarmTask: Task | null;
  triggeredAlarms: string[]; // List of task IDs whose alarms have fired
  fetchTasks: () => Promise<void>;
  addTask: (taskData: Omit<CreateTaskDTO, 'notificationId'>) => Promise<void>;
  toggleTaskCompletion: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  triggerAlarm: (task: Task) => void;
  dismissAlarm: () => void;
  snoozeTask: (task: Task, minutes?: number) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  activeAlarmTask: null,
  triggeredAlarms: [],

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get<Task[]>('/tasks');
      set({
        tasks: response.data.sort(
          (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
        ),
        isLoading: false,
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch tasks', isLoading: false });
    }
  },

  addTask: async (taskData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post<Task>('/tasks', taskData);

      set((state) => ({
        tasks: [...state.tasks, response.data].sort(
          (a, b) => new Date(a.time).getTime() - new Date(b.time).getTime()
        ),
        isLoading: false,
      }));
    } catch (err: any) {
      set({ error: err.message || 'Failed to create task', isLoading: false });
    }
  },

  toggleTaskCompletion: async (id: string) => {
    const task = get().tasks.find((t) => t._id === id);
    if (!task) return;

    const nextCompleted = !task.isCompleted;

    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === id ? { ...t, isCompleted: nextCompleted } : t
      ),
      // If completed, dismiss any active alarm for this task
      activeAlarmTask: state.activeAlarmTask?._id === id ? null : state.activeAlarmTask,
    }));

    try {
      await api.put(`/tasks/${id}`, { isCompleted: nextCompleted });
    } catch (err: any) {
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t._id === id ? { ...t, isCompleted: task.isCompleted } : t
        ),
        error: err.message,
      }));
    }
  },

  deleteTask: async (id: string) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== id),
      activeAlarmTask: state.activeAlarmTask?._id === id ? null : state.activeAlarmTask,
    }));

    try {
      await api.delete(`/tasks/${id}`);
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  triggerAlarm: (task: Task) => {
    const state = get();
    if (!state.triggeredAlarms.includes(task._id)) {
      set({
        activeAlarmTask: task,
        triggeredAlarms: [...state.triggeredAlarms, task._id],
      });

      // Also trigger browser push notification if supported
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`🚨 TASK BUZZ: ${task.title}`, {
          body: task.subTasks.length
            ? `Action steps: ${task.subTasks.join(' • ')}`
            : 'Scheduled task is active right now!',
          icon: '/favicon.ico',
        });
      }
    }
  },

  dismissAlarm: () => {
    set({ activeAlarmTask: null });
  },

  snoozeTask: async (task: Task, minutes = 5) => {
    const newTime = new Date(Date.now() + minutes * 60 * 1000).toISOString();

    set((state) => ({
      activeAlarmTask: null,
      // Remove from triggeredAlarms so it can re-trigger in 5 mins
      triggeredAlarms: state.triggeredAlarms.filter((id) => id !== task._id),
      tasks: state.tasks.map((t) =>
        t._id === task._id ? { ...t, time: newTime } : t
      ),
    }));

    try {
      await api.put(`/tasks/${task._id}`, { time: newTime });
    } catch (err: any) {
      console.error('Error snoozing task:', err);
    }
  },
}));
