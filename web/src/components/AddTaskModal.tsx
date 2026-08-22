import React, { useState } from 'react';
import { X, Plus, Clock, Trash2, Volume2, Bell } from 'lucide-react';
import { soundService } from '../services/soundService';

interface AddTaskModalProps {
  isOpen: boolean;
  targetDate: Date;
  targetDayLabel: string;
  onClose: () => void;
  onAdd: (task: {
    title: string;
    subTasks: string[];
    time: string;
    reminderMinutes: number;
    soundTone: 'chime' | 'alarm' | 'marimba';
  }) => void;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  targetDate,
  targetDayLabel,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [timeString, setTimeString] = useState('09:00');
  const [reminderMinutes, setReminderMinutes] = useState<number>(0); // Default: At task time
  const [soundTone, setSoundTone] = useState<'chime' | 'alarm' | 'marimba'>('alarm');
  const [subTasks, setSubTasks] = useState<string[]>([]);
  const [newSubTask, setNewSubTask] = useState('');

  if (!isOpen) return null;

  const handleAddSubTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (newSubTask.trim()) {
      setSubTasks([...subTasks, newSubTask.trim()]);
      setNewSubTask('');
    }
  };

  const handleRemoveSubTask = (index: number) => {
    setSubTasks(subTasks.filter((_, i) => i !== index));
  };

  const handleTestSound = () => {
    soundService.playTone(soundTone);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Ask notification permission if not yet requested
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const finalDateTime = new Date(targetDate);
    const [hours, minutes] = timeString.split(':').map((v) => parseInt(v, 10) || 0);
    finalDateTime.setHours(hours, minutes, 0, 0);

    onAdd({
      title: title.trim(),
      subTasks,
      time: finalDateTime.toISOString(),
      reminderMinutes,
      soundTone,
    });

    setTitle('');
    setSubTasks([]);
    setNewSubTask('');
    setTimeString('09:00');
    setReminderMinutes(0);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <span className="text-xs font-bold tracking-wider text-indigo-600 uppercase">
              {targetDayLabel}
            </span>
            <h2 className="text-xl font-bold text-slate-900">Plan New Task</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Task Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              What to do? (Task Title)
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Client strategy meeting"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none transition-all"
            />
          </div>

          {/* Time and Reminder Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Scheduled Time
              </label>
              <div className="relative">
                <input
                  type="time"
                  required
                  value={timeString}
                  onChange={(e) => setTimeString(e.target.value)}
                  className="w-full px-4 py-2.5 pl-10 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none transition-all"
                />
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Bell className="w-3.5 h-3.5 text-indigo-500" /> When to Buzz & Notify?
              </label>
              <select
                value={reminderMinutes}
                onChange={(e) => setReminderMinutes(parseInt(e.target.value, 10))}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none bg-white font-medium"
              >
                <option value={0}>⚡ At exact task time (0m)</option>
                <option value={5}>🔔 5 minutes before</option>
                <option value={15}>🔔 15 minutes before</option>
                <option value={30}>🔔 30 minutes before</option>
              </select>
            </div>
          </div>

          {/* Tone Selector and Audio Test */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4">
            <label className="block text-xs font-bold text-indigo-900 uppercase tracking-wider mb-2">
              🔊 Alarm Sound / Buzzer Tone
            </label>
            <div className="flex items-center gap-3">
              <select
                value={soundTone}
                onChange={(e) => setSoundTone(e.target.value as any)}
                className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-semibold text-indigo-900 focus:outline-none"
              >
                <option value="alarm">🚨 Digital Alarm Buzz (Loud Beep)</option>
                <option value="chime">🔔 Bell Chime (Ding-Dong)</option>
                <option value="marimba">🎵 Gentle Marimba</option>
              </select>
              <button
                type="button"
                onClick={handleTestSound}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                title="Click to test tone"
              >
                <Volume2 className="w-3.5 h-3.5" /> Test Sound
              </button>
            </div>
            <p className="text-[11px] text-indigo-700 mt-2">
              The app will ring this buzzer tone and pop up an alert when the time arrives!
            </p>
          </div>

          {/* Subtasks */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              How to do it? (Actionable Sub-tasks)
            </label>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Review agenda before meeting"
                value={newSubTask}
                onChange={(e) => setNewSubTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubTask();
                  }
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 text-sm outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => handleAddSubTask()}
                className="px-4 py-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-xl font-semibold text-sm flex items-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>

            {subTasks.length > 0 && (
              <div className="mt-3 space-y-2">
                {subTasks.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-700"
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-bold text-indigo-600 bg-white px-1.5 py-0.5 rounded shadow-xs">
                        {idx + 1}
                      </span>
                      {step}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubTask(idx)}
                      className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100">
            <button
              type="submit"
              disabled={!title.trim()}
              className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Set Task & Activate Alarm Reminder
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
