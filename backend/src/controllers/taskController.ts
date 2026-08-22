import { Request, Response } from 'express';
import { Task } from '../models/Task';

// GET /api/tasks
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  try {
    const tasks = await Task.find().sort({ time: 1 });
    res.status(200).json(tasks);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

// POST /api/tasks
export const createTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, subTasks, time, reminderMinutes, soundTone, notificationId } = req.body;
    if (!title || !time) {
      res.status(400).json({ message: 'Title and time are required fields.' });
      return;
    }

    const newTask = await Task.create({
      title,
      subTasks: Array.isArray(subTasks) ? subTasks : [],
      time: new Date(time),
      reminderMinutes: typeof reminderMinutes === 'number' ? reminderMinutes : 0,
      soundTone: soundTone || 'alarm',
      notificationId: notificationId || null,
    });
    res.status(201).json(newTask);
  } catch (error: any) {
    res.status(400).json({ message: 'Error creating task', error: error.message });
  }
};

// PUT /api/tasks/:id
export const updateTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (updateData.time) {
      updateData.time = new Date(updateData.time);
    }

    const updatedTask = await Task.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    res.status(200).json(updatedTask);
  } catch (error: any) {
    res.status(400).json({ message: 'Error updating task', error: error.message });
  }
};

// DELETE /api/tasks/:id
export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      res.status(404).json({ message: 'Task not found' });
      return;
    }
    res.status(200).json({ message: 'Task deleted successfully', id });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};
