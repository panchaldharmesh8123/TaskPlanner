import React, { useEffect } from 'react';
import { BellRing, CheckCircle2, X, Clock, Sparkles } from 'lucide-react';
import { Task } from '../types/task';
import { soundService } from '../services/soundService';

interface AlarmAlertModalProps {
  task: Task | null;
  onDismiss: () => void;
  onComplete: (id: string) => void;
  onSnooze: (task: Task, minutes: number) => void;
}

export const AlarmAlertModal: React.FC<AlarmAlertModalProps> = ({
  task,
  onDismiss,
  onComplete,
  onSnooze,
}) => {
  useEffect(() => {
    if (task) {
      // Play alarm tone
      soundService.playTone(task.soundTone || 'alarm');

      // Repeat tone every 4 seconds until dismissed
      const interval = setInterval(() => {
        soundService.playTone(task.soundTone || 'alarm');
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [task]);

  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-bounce-short">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border-4 border-amber-400 overflow-hidden text-center p-6 relative animate-pulse-slow">
        {/* Animated Bell Header */}
        <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
          <BellRing className="w-10 h-10" />
        </div>

        <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider rounded-full mb-2">
          ⏰ Task Reminder & Buzz!
        </span>

        <h2 className="text-2xl font-black text-slate-900 leading-tight mb-2">
          {task.title}
        </h2>

        <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5 mb-4">
          <Clock className="w-3.5 h-3.5" />
          Scheduled for: {new Date(task.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>

        {/* Subtasks */}
        {task.subTasks && task.subTasks.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left mb-6 max-h-40 overflow-y-auto">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Action Steps ("How to do it"):
            </h4>
            <div className="space-y-1.5">
              {task.subTasks.map((step, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                  <span className="font-bold text-indigo-600 bg-white px-1.5 py-0.5 rounded shadow-xs">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <button
            onClick={() => {
              onComplete(task._id);
              onDismiss();
            }}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 text-sm transition-all"
          >
            <CheckCircle2 className="w-5 h-5" /> Mark as Done & Stop Alarm
          </button>

          <div className="flex gap-2">
            <button
              onClick={() => onSnooze(task, 5)}
              className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-all"
            >
              😴 Snooze 5 Mins
            </button>
            <button
              onClick={onDismiss}
              className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-all"
            >
              <X className="w-4 h-4 inline mr-1" /> Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
