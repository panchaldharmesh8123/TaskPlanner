import React, { useState } from 'react';
import { CheckCircle, Circle, Trash2, Clock, ChevronDown, ChevronUp, Bell, Volume2 } from 'lucide-react';
import { format } from 'date-fns';
import { Task } from '../types/task';
import { soundService } from '../services/soundService';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete }) => {
  const [expanded, setExpanded] = useState(false);

  let formattedTime = 'No time set';
  try {
    formattedTime = format(new Date(task.time), 'hh:mm a');
  } catch {
    formattedTime = String(task.time);
  }

  const reminderLabel =
    task.reminderMinutes === 0
      ? 'Buzz at time'
      : task.reminderMinutes
      ? `Buzz ${task.reminderMinutes}m before`
      : 'Buzz at time';

  const toneLabel =
    task.soundTone === 'chime'
      ? 'Chime'
      : task.soundTone === 'marimba'
      ? 'Marimba'
      : 'Alarm Buzz';

  return (
    <div
      className={`bg-white rounded-2xl p-5 mb-4 border transition-all duration-200 shadow-sm hover:shadow-md ${
        task.isCompleted ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          onClick={() => onToggle(task._id)}
          className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors focus:outline-none"
        >
          {task.isCompleted ? (
            <CheckCircle className="w-6 h-6 text-emerald-500 fill-emerald-50" />
          ) : (
            <Circle className="w-6 h-6 text-slate-400 hover:text-indigo-600" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <h3
            className={`text-base font-semibold transition-all ${
              task.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
            }`}
          >
            {task.title}
          </h3>

          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
              <Clock className="w-3.5 h-3.5" />
              <span>{formattedTime}</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">
              <Bell className="w-3.5 h-3.5 text-amber-500" />
              <span>{reminderLabel}</span>
            </div>

            <button
              onClick={() => soundService.playTone(task.soundTone || 'alarm')}
              className="flex items-center gap-1 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 px-2 py-0.5 rounded-md transition-colors font-medium"
              title="Click to test tone"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>{toneLabel}</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => onDelete(task._id)}
          className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
          title="Delete task"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {task.subTasks && task.subTasks.length > 0 && (
        <div className="mt-4 pt-3 border-t border-slate-100">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center justify-between w-full text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors py-1"
          >
            <span>How to do it ({task.subTasks.length} action steps)</span>
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {expanded && (
            <div className="mt-2.5 space-y-2 pl-2">
              {task.subTasks.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-700">
                  <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-[11px]">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
