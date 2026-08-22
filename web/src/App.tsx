import React, { useEffect, useState } from 'react';
import { Sun, Calendar, Plus, Sparkles, CheckCircle2, BellRing, Volume2, ShieldCheck } from 'lucide-react';
import { isToday, isTomorrow, addDays } from 'date-fns';
import { useTaskStore } from './store/taskStore';
import { TaskCard } from './components/TaskCard';
import { AddTaskModal } from './components/AddTaskModal';
import { AlarmAlertModal } from './components/AlarmAlertModal';
import { soundService } from './services/soundService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow'>('today');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notificationState, setNotificationState] = useState<string>('default');

  const {
    tasks,
    isLoading,
    activeAlarmTask,
    fetchTasks,
    addTask,
    toggleTaskCompletion,
    deleteTask,
    triggerAlarm,
    dismissAlarm,
    snoozeTask,
  } = useTaskStore();

  // 1. Initial Load & Fetch
  useEffect(() => {
    fetchTasks();
    if ('Notification' in window) {
      setNotificationState(Notification.permission);
    }
  }, []);

  // 2. High-precision Alarm & Buzzer Engine (Checks every second)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();

      tasks.forEach((task) => {
        if (task.isCompleted) return;

        const taskTimeMs = new Date(task.time).getTime();
        const offsetMinutes = typeof task.reminderMinutes === 'number' ? task.reminderMinutes : 0;
        const triggerTimeMs = taskTimeMs - offsetMinutes * 60 * 1000;

        // Trigger if current time is at or past trigger time (within a 5-minute activation window)
        if (now >= triggerTimeMs && now <= triggerTimeMs + 5 * 60 * 1000) {
          triggerAlarm(task);
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [tasks, triggerAlarm]);

  const handleEnableAudioAndNotifications = async () => {
    // Unlock Web Audio context with direct user gesture
    soundService.playTone('chime');

    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationState(perm);
    }
  };

  const todayTasks = tasks
    .filter((task) => {
      try {
        return isToday(new Date(task.time));
      } catch {
        return false;
      }
    })
    .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  const tomorrowTasks = tasks
    .filter((task) => {
      try {
        return isTomorrow(new Date(task.time));
      } catch {
        return false;
      }
    })
    .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  const currentList = activeTab === 'today' ? todayTasks : tomorrowTasks;
  const targetDate = activeTab === 'today' ? new Date() : addDays(new Date(), 1);
  const completedCount = currentList.filter((t) => t.isCompleted).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 backdrop-blur-md bg-white/90">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-bold text-slate-900">Life Planner</h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">What to do & How to do it</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200/60">
            <button
              onClick={() => setActiveTab('today')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'today'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              Today
              <span className="ml-1 text-[11px] font-normal opacity-80">
                ({todayTasks.length})
              </span>
            </button>
            <button
              onClick={() => setActiveTab('tomorrow')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'tomorrow'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-500" />
              Tomorrow
              <span className="ml-1 text-[11px] font-normal opacity-80">
                ({tomorrowTasks.length})
              </span>
            </button>
          </div>
        </div>

        {/* Audio & Notification Enable Banner */}
        {notificationState !== 'granted' && (
          <div className="bg-amber-50 border-t border-amber-100 px-4 py-2 text-xs text-amber-900 flex items-center justify-between">
            <div className="flex items-center gap-2 max-w-md">
              <BellRing className="w-4 h-4 text-amber-600 flex-shrink-0 animate-bounce" />
              <span>
                <strong>Enable Sound & Notifications:</strong> Click to allow audio alarm buzzers and popup reminders!
              </span>
            </div>
            <button
              onClick={handleEnableAudioAndNotifications}
              className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-[11px] shadow-xs flex items-center gap-1 transition-all"
            >
              <Volume2 className="w-3.5 h-3.5" /> Enable Audio & Alert
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="max-w-2xl mx-auto w-full px-4 py-6 flex-1">
        {/* Progress & Add Action Bar */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {activeTab === 'today' ? "Today's Focus" : "Tomorrow's Plan"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {currentList.length > 0
                ? `${completedCount} of ${currentList.length} tasks completed`
                : 'Zero tasks planned'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => soundService.playTone('alarm')}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              title="Test the buzzer sound"
            >
              <Volume2 className="w-4 h-4 text-indigo-600" />
              Test Buzz
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-semibold text-xs shadow-lg transition-all transform hover:-translate-y-0.5 ${
                activeTab === 'today'
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
              }`}
            >
              <Plus className="w-4 h-4" />
              Plan Task
            </button>
          </div>
        </div>

        {/* Task List */}
        {isLoading && tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-xs font-medium">Syncing with MongoDB...</p>
          </div>
        ) : currentList.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-12 text-center my-8">
            <div className="w-14 h-14 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {activeTab === 'today'
                ? 'No tasks scheduled for today yet!'
                : 'Nothing planned for tomorrow yet.'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Tap the "+ Plan Task" button to schedule your tasks, actionable steps, and audible alarm buzzers.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {currentList.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggle={toggleTaskCompletion}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </main>

      {/* Task Creation Modal */}
      <AddTaskModal
        isOpen={isModalOpen}
        targetDate={targetDate}
        targetDayLabel={activeTab === 'today' ? 'Today' : 'Tomorrow'}
        onClose={() => setIsModalOpen(false)}
        onAdd={addTask}
      />

      {/* Active Alarm & Buzzer Modal Popup */}
      <AlarmAlertModal
        task={activeAlarmTask}
        onDismiss={dismissAlarm}
        onComplete={toggleTaskCompletion}
        onSnooze={snoozeTask}
      />
    </div>
  );
}
