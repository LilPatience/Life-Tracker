import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Task, Goal, Habit, UserStats, XP_PER_PRIORITY } from '../types';
import {
  getTasks, saveTasks,
  getGoals, saveGoals,
  getHabits, saveHabits,
  getUserStats, saveUserStats,
  calcLevel, checkBadges, updateDailyStreak,
} from '../storage';

interface AppContextValue {
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  stats: UserStats;
  loading: boolean;
  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  addGoal: (goal: Goal) => Promise<void>;
  updateGoal: (goal: Goal) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  addHabit: (habit: Habit) => Promise<void>;
  updateHabit: (habit: Habit) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  markHabitToday: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalXP: 0, level: 1, tasksCompleted: 0,
    dailyStreak: 0, bestDailyStreak: 0, lastActiveDate: null, badges: [],
  });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const [t, g, h, s] = await Promise.all([getTasks(), getGoals(), getHabits(), getUserStats()]);
    setTasks(t);
    setGoals(g);
    setHabits(h);
    setStats(s);
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // ─── Tasks ─────────────────────────────────────────────────────────────────

  const addTask = async (task: Task) => {
    const next = [...tasks, task];
    setTasks(next);
    await saveTasks(next);
  };

  const updateTask = async (task: Task) => {
    const next = tasks.map(t => t.id === task.id ? task : t);
    setTasks(next);
    await saveTasks(next);
  };

  const deleteTask = async (id: string) => {
    const next = tasks.filter(t => t.id !== id);
    setTasks(next);
    await saveTasks(next);
  };

  const completeTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task || task.completed) return;

    const next = tasks.map(t => t.id === id ? { ...t, completed: true } : t);
    setTasks(next);
    await saveTasks(next);

    let s = { ...stats };
    s.totalXP += XP_PER_PRIORITY[task.priority];
    s.tasksCompleted += 1;
    s.level = calcLevel(s.totalXP);
    s = updateDailyStreak(s);
    s = checkBadges(s);
    setStats(s);
    await saveUserStats(s);
  };

  // ─── Goals ─────────────────────────────────────────────────────────────────

  const addGoal = async (goal: Goal) => {
    const next = [...goals, goal];
    setGoals(next);
    await saveGoals(next);
  };

  const updateGoal = async (goal: Goal) => {
    const next = goals.map(g => g.id === goal.id ? goal : g);
    setGoals(next);
    await saveGoals(next);
  };

  const deleteGoal = async (id: string) => {
    const next = goals.filter(g => g.id !== id);
    setGoals(next);
    await saveGoals(next);
  };

  // ─── Habits ────────────────────────────────────────────────────────────────

  const addHabit = async (habit: Habit) => {
    const next = [...habits, habit];
    setHabits(next);
    await saveHabits(next);
  };

  const updateHabit = async (habit: Habit) => {
    const next = habits.map(h => h.id === habit.id ? habit : h);
    setHabits(next);
    await saveHabits(next);
  };

  const deleteHabit = async (id: string) => {
    const next = habits.filter(h => h.id !== id);
    setHabits(next);
    await saveHabits(next);
  };

  const markHabitToday = async (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    const next = habits.map(h => {
      if (h.id !== id) return h;
      if (h.completedDates.includes(today)) return h;

      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const newStreak = h.lastCompletedDate === yesterday ? h.currentStreak + 1 : 1;
      return {
        ...h,
        currentStreak: newStreak,
        bestStreak: Math.max(newStreak, h.bestStreak),
        lastCompletedDate: today,
        completedDates: [...h.completedDates, today],
      };
    });
    setHabits(next);
    await saveHabits(next);
  };

  return (
    <AppContext.Provider value={{
      tasks, goals, habits, stats, loading,
      addTask, updateTask, deleteTask, completeTask,
      addGoal, updateGoal, deleteGoal,
      addHabit, updateHabit, deleteHabit, markHabitToday,
      reload,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
