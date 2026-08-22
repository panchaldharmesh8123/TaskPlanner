import { Schema, model, Document } from 'mongoose';

export interface ITask extends Document {
  title: string;
  subTasks: string[];
  time: Date;
  isCompleted: boolean;
  reminderMinutes: number;
  soundTone: string;
  notificationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    subTasks: {
      type: [String],
      default: [],
    },
    time: {
      type: Date,
      required: [true, 'Scheduled time is required'],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    reminderMinutes: {
      type: Number,
      default: 0, // 0 = at task time, 15 = 15m before, etc.
    },
    soundTone: {
      type: String,
      default: 'alarm',
    },
    notificationId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

export const Task = model<ITask>('Task', taskSchema);
