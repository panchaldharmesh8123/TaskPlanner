import { create } from 'zustand';
import { Task, CreateTaskDTO } from '../types/task';
import api from '../services/api';
import { scheduleTaskReminder, cancelTaskReminder } from '../services/notificationService';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (taskData: Omit<CreateTaskDTO, 'notificationId'>) => Promise<void>;
  toggleTaskCompletion: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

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
      const scheduledDate = new Date(taskData.time);
      const notificationId = await scheduleTaskReminder(
        taskData.title,
        taskData.subTasks,
        scheduledDate
      );

      const response = await api.post<Task>('/tasks', {
        ...taskData,
        notificationId,
      });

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

    // Optimistic UI update
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === id ? { ...t, isCompleted: nextCompleted } : t
      ),
    }));

    try {
      await api.put(`/tasks/${id}`, { isCompleted: nextCompleted });
    } catch (err: any) {
      // Revert if API fails
      set((state) => ({
        tasks: state.tasks.map((t) =>
          t._id === id ? { ...t, isCompleted: task.isCompleted } : t
        ),
        error: err.message,
      }));
    }
  },

  deleteTask: async (id: string) => {
    const task = get().tasks.find((t) => t._id === id);
    if (!task) return;

    try {
      if (task.notificationId) {
        await cancelTaskReminder(task.notificationId);
      }

      set((state) => ({
        tasks: state.tasks.filter((t) => t._id !== id),
      }));

      await api.delete(`/tasks/${id}`);
    } catch (err: any) {
      set({ error: err.message });
    }
  },
}));
