import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, Goal, Habit, UserStats, Badge, BADGES, XP_PER_LEVEL } from '../types';

const KEYS = {
  TASKS: 'lt_tasks',
  GOALS: 'lt_goals',
  HABITS: 'lt_habits',
  USER_STATS: 'lt_user_stats',
};

const DEFAULT_STATS: UserStats = {
  totalXP: 0,
  level: 1,
  tasksCompleted: 0,
  dailyStreak: 0,
  bestDailyStreak: 0,
  lastActiveDate: null,
  badges: BADGES.map(b => ({ ...b, unlocked: false })),
};

// ─── Tasks ────────────────────────────────────────────────────────────────────

export async function getTasks(): Promise<Task[]> {
  const raw = await AsyncStorage.getItem(KEYS.TASKS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export async function getGoals(): Promise<Goal[]> {
  const raw = await AsyncStorage.getItem(KEYS.GOALS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveGoals(goals: Goal[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
}

// ─── Habits ───────────────────────────────────────────────────────────────────

export async function getHabits(): Promise<Habit[]> {
  const raw = await AsyncStorage.getItem(KEYS.HABITS);
  return raw ? JSON.parse(raw) : [];
}

export async function saveHabits(habits: Habit[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits));
}

// ─── User Stats ───────────────────────────────────────────────────────────────

export async function getUserStats(): Promise<UserStats> {
  const raw = await AsyncStorage.getItem(KEYS.USER_STATS);
  if (!raw) return DEFAULT_STATS;
  const stored = JSON.parse(raw) as UserStats;
  // Merge in any new badges added after first run
  const existingIds = new Set(stored.badges.map(b => b.id));
  const newBadges: Badge[] = BADGES.filter(b => !existingIds.has(b.id)).map(b => ({ ...b, unlocked: false }));
  return { ...stored, badges: [...stored.badges, ...newBadges] };
}

export async function saveUserStats(stats: UserStats): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_STATS, JSON.stringify(stats));
}

// ─── XP / Level helpers ───────────────────────────────────────────────────────

export function calcLevel(totalXP: number): number {
  return Math.floor(totalXP / XP_PER_LEVEL) + 1;
}

export function xpForNextLevel(totalXP: number): { current: number; needed: number } {
  const level = calcLevel(totalXP);
  const baseXP = (level - 1) * XP_PER_LEVEL;
  return { current: totalXP - baseXP, needed: XP_PER_LEVEL };
}

// ─── Badge unlock logic ───────────────────────────────────────────────────────

export function checkBadges(stats: UserStats): UserStats {
  const today = new Date().toISOString().split('T')[0];
  const badges = stats.badges.map(badge => {
    if (badge.unlocked) return badge;
    let shouldUnlock = false;
    switch (badge.id) {
      case 'first_task': shouldUnlock = stats.tasksCompleted >= 1; break;
      case 'streak_3':   shouldUnlock = stats.dailyStreak >= 3; break;
      case 'streak_7':   shouldUnlock = stats.dailyStreak >= 7; break;
      case 'streak_30':  shouldUnlock = stats.dailyStreak >= 30; break;
      case 'tasks_10':   shouldUnlock = stats.tasksCompleted >= 10; break;
      case 'tasks_50':   shouldUnlock = stats.tasksCompleted >= 50; break;
      case 'tasks_100':  shouldUnlock = stats.tasksCompleted >= 100; break;
      case 'level_5':    shouldUnlock = stats.level >= 5; break;
      case 'level_10':   shouldUnlock = stats.level >= 10; break;
      case 'xp_1000':    shouldUnlock = stats.totalXP >= 1000; break;
    }
    return shouldUnlock ? { ...badge, unlocked: true, unlockedAt: today } : badge;
  });
  return { ...stats, badges };
}

// ─── Daily streak update ──────────────────────────────────────────────────────

export function updateDailyStreak(stats: UserStats): UserStats {
  const today = new Date().toISOString().split('T')[0];
  if (stats.lastActiveDate === today) return stats;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const newStreak = stats.lastActiveDate === yesterday ? stats.dailyStreak + 1 : 1;
  const bestStreak = Math.max(newStreak, stats.bestDailyStreak);

  return { ...stats, dailyStreak: newStreak, bestDailyStreak: bestStreak, lastActiveDate: today };
}
