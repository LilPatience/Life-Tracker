export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  date: string; // YYYY-MM-DD
  goalId?: string;
  priority: Priority;
  xpReward: number;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  color: string;
  icon: string;
  linkedTaskIds: string[];
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  color: string;
  icon: string;
  currentStreak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  completedDates: string[];
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface UserStats {
  totalXP: number;
  level: number;
  tasksCompleted: number;
  dailyStreak: number;
  bestDailyStreak: number;
  lastActiveDate: string | null;
  badges: Badge[];
}

export const XP_PER_PRIORITY: Record<Priority, number> = {
  low: 10,
  medium: 25,
  high: 50,
};

export const XP_PER_LEVEL = 500;

export const BADGES: Omit<Badge, 'unlocked' | 'unlockedAt'>[] = [
  { id: 'first_task', name: 'First Step', description: 'Complete your first task', icon: '🎯' },
  { id: 'streak_3', name: 'On Fire', description: '3-day daily streak', icon: '🔥' },
  { id: 'streak_7', name: 'Week Warrior', description: '7-day daily streak', icon: '⚔️' },
  { id: 'streak_30', name: 'Month Master', description: '30-day daily streak', icon: '👑' },
  { id: 'tasks_10', name: 'Task Master', description: 'Complete 10 tasks', icon: '✅' },
  { id: 'tasks_50', name: 'Grinder', description: 'Complete 50 tasks', icon: '💪' },
  { id: 'tasks_100', name: 'Century Club', description: 'Complete 100 tasks', icon: '💯' },
  { id: 'level_5', name: 'Rising Star', description: 'Reach level 5', icon: '⭐' },
  { id: 'level_10', name: 'Legend', description: 'Reach level 10', icon: '🏆' },
  { id: 'xp_1000', name: 'XP Collector', description: 'Earn 1000 XP', icon: '💎' },
];

export const GOAL_COLORS = ['#6c63ff', '#ff6584', '#43d97e', '#ffa502', '#00d2ff', '#ff6b6b'];
export const GOAL_ICONS = ['🎯', '💪', '📚', '🏃', '💡', '🎨', '🚀', '❤️', '💰', '🧘'];
