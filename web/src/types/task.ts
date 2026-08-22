export interface Task {
  _id: string;
  title: string;
  subTasks: string[];
  time: string; // ISO 8601 string
  isCompleted: boolean;
  reminderMinutes?: number; // 0 = at task time, 5 = 5m before, 15 = 15m before, etc.
  soundTone?: 'chime' | 'alarm' | 'marimba';
  notificationId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateTaskDTO = Omit<Task, '_id' | 'isCompleted' | 'createdAt' | 'updatedAt'>;
