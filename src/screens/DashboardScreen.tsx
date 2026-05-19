import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { xpForNextLevel } from '../storage';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function DashboardScreen({ navigation }: any) {
  const { tasks, habits, stats } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.date === today);
  const completedToday = todayTasks.filter(t => t.completed).length;
  const xp = xpForNextLevel(stats.totalXP);
  const progressPct = xp.current / xp.needed;

  const recentBadges = stats.badges.filter(b => b.unlocked).slice(-3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good {getGreeting()},</Text>
          <Text style={styles.date}>{format(new Date(), 'EEEE, MMM d')}</Text>
        </View>
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>LVL {stats.level}</Text>
        </View>
      </View>

      {/* XP Bar */}
      <View style={styles.xpCard}>
        <View style={styles.xpHeader}>
          <Text style={styles.xpLabel}>⚡ {stats.totalXP} XP</Text>
          <Text style={styles.xpSub}>{xp.current} / {xp.needed} to level {stats.level + 1}</Text>
        </View>
        <View style={styles.xpBarBg}>
          <View style={[styles.xpBarFill, { width: `${progressPct * 100}%` }]} />
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatCard label="🔥 Streak" value={`${stats.dailyStreak}d`} color={colors.warning} />
        <StatCard label="✅ Today" value={`${completedToday}/${todayTasks.length}`} color={colors.success} />
        <StatCard label="🏆 Best" value={`${stats.bestDailyStreak}d`} color={colors.primary} />
      </View>

      {/* Today's Tasks Preview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Today')}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>
        {todayTasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No tasks today. Add some!</Text>
          </View>
        ) : (
          todayTasks.slice(0, 3).map(task => (
            <View key={task.id} style={styles.taskRow}>
              <View style={[styles.dot, { backgroundColor: task.completed ? colors.success : priorityColor(task.priority) }]} />
              <Text style={[styles.taskTitle, task.completed && styles.taskDone]}>{task.title}</Text>
              <Text style={styles.taskXP}>+{task.xpReward}xp</Text>
            </View>
          ))
        )}
      </View>

      {/* Habits */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Habits</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Streaks')}>
            <Text style={styles.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>
        {habits.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No habits yet. Add one!</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {habits.slice(0, 5).map(h => {
              const doneToday = h.completedDates.includes(today);
              return (
                <View key={h.id} style={[styles.habitChip, { borderColor: h.color, backgroundColor: doneToday ? h.color + '33' : colors.card }]}>
                  <Text style={styles.habitIcon}>{h.icon}</Text>
                  <Text style={styles.habitName}>{h.name}</Text>
                  <Text style={[styles.habitStreak, { color: h.color }]}>🔥{h.currentStreak}</Text>
                </View>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Recent Badges */}
      {recentBadges.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Badges</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Rewards')}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.badgeRow}>
            {recentBadges.map(b => (
              <View key={b.id} style={styles.badgeChip}>
                <Text style={styles.badgeIcon}>{b.icon}</Text>
                <Text style={styles.badgeName}>{b.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderColor: color + '55' }]}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Morning';
  if (h < 17) return 'Afternoon';
  return 'Evening';
}

function priorityColor(p: string) {
  if (p === 'high') return colors.high;
  if (p === 'medium') return colors.medium;
  return colors.low;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  greeting: { color: colors.subtext, fontSize: 14 },
  date: { color: colors.text, fontSize: 22, fontWeight: '700' },
  levelBadge: { backgroundColor: colors.primary + '33', borderColor: colors.primary, borderWidth: 1, borderRadius: radius.xl, paddingHorizontal: 14, paddingVertical: 6 },
  levelText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  xpCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
  xpHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  xpLabel: { color: colors.xp, fontWeight: '700', fontSize: 16 },
  xpSub: { color: colors.subtext, fontSize: 12 },
  xpBarBg: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  xpBarFill: { height: 8, backgroundColor: colors.xp, borderRadius: 4 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center', borderWidth: 1 },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { color: colors.subtext, fontSize: 11, marginTop: 2 },
  section: { marginBottom: spacing.lg },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  seeAll: { color: colors.primary, fontSize: 13 },
  emptyCard: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  emptyText: { color: colors.subtext, fontSize: 13 },
  taskRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.xs, gap: spacing.sm },
  dot: { width: 8, height: 8, borderRadius: 4 },
  taskTitle: { flex: 1, color: colors.text, fontSize: 14 },
  taskDone: { textDecorationLine: 'line-through', color: colors.subtext },
  taskXP: { color: colors.xp, fontSize: 11, fontWeight: '600' },
  habitChip: { borderRadius: radius.lg, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, marginRight: spacing.sm, alignItems: 'center', minWidth: 80 },
  habitIcon: { fontSize: 22, marginBottom: 2 },
  habitName: { color: colors.text, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  habitStreak: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: spacing.sm },
  badgeChip: { backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center', flex: 1 },
  badgeIcon: { fontSize: 28 },
  badgeName: { color: colors.text, fontSize: 11, fontWeight: '600', marginTop: 4, textAlign: 'center' },
});
