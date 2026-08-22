export interface Task {
  _id: string;
  title: string;
  subTasks: string[];
  time: string; // ISO 8601 string
  isCompleted: boolean;
  notificationId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateTaskDTO = Omit<Task, '_id' | 'isCompleted' | 'createdAt' | 'updatedAt'>;
