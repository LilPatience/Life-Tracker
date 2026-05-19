import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { xpForNextLevel } from '../storage';
import { XP_PER_LEVEL } from '../types';

export default function RewardsScreen() {
  const { stats } = useApp();
  const xp = xpForNextLevel(stats.totalXP);
  const progressPct = xp.current / xp.needed;

  const unlocked = stats.badges.filter(b => b.unlocked);
  const locked = stats.badges.filter(b => !b.unlocked);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Level card */}
      <View style={styles.levelCard}>
        <Text style={styles.levelEmoji}>⚡</Text>
        <Text style={styles.levelNum}>Level {stats.level}</Text>
        <Text style={styles.levelXP}>{stats.totalXP} total XP</Text>

        <View style={styles.xpBarBg}>
          <View style={[styles.xpBarFill, { width: `${progressPct * 100}%` }]} />
        </View>
        <Text style={styles.xpProgress}>{xp.current} / {xp.needed} XP to Level {stats.level + 1}</Text>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        <StatBox label="Tasks Done" value={stats.tasksCompleted} icon="✅" color={colors.success} />
        <StatBox label="Day Streak" value={stats.dailyStreak} icon="🔥" color={colors.warning} />
        <StatBox label="Best Streak" value={stats.bestDailyStreak} icon="🏅" color={colors.primary} />
        <StatBox label="Badges" value={unlocked.length} icon="🏆" color={colors.xp} />
      </View>

      {/* Unlocked badges */}
      {unlocked.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Earned Badges</Text>
          <View style={styles.badgeGrid}>
            {unlocked.map(badge => (
              <View key={badge.id} style={[styles.badgeCard, styles.badgeUnlocked]}>
                <Text style={styles.badgeEmoji}>{badge.icon}</Text>
                <Text style={styles.badgeName}>{badge.name}</Text>
                <Text style={styles.badgeDesc}>{badge.description}</Text>
                {badge.unlockedAt && <Text style={styles.badgeDate}>🗓 {badge.unlockedAt}</Text>}
              </View>
            ))}
          </View>
        </>
      )}

      {/* Locked badges */}
      <Text style={styles.sectionTitle}>Upcoming Badges</Text>
      <View style={styles.badgeGrid}>
        {locked.map(badge => (
          <View key={badge.id} style={[styles.badgeCard, styles.badgeLocked]}>
            <Text style={[styles.badgeEmoji, styles.badgeEmojiLocked]}>{badge.icon}</Text>
            <Text style={[styles.badgeName, styles.badgeNameLocked]}>{badge.name}</Text>
            <Text style={styles.badgeDesc}>{badge.description}</Text>
          </View>
        ))}
      </View>

      {/* XP guide */}
      <View style={styles.xpGuide}>
        <Text style={styles.xpGuideTitle}>How to earn XP</Text>
        <Row icon="🟢" label="Low priority task" xp={10} />
        <Row icon="🟡" label="Medium priority task" xp={25} />
        <Row icon="🔴" label="High priority task" xp={50} />
        <Text style={styles.xpGuideSub}>Each level requires {XP_PER_LEVEL} XP</Text>
      </View>
    </ScrollView>
  );
}

function StatBox({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  return (
    <View style={[styles.statBox, { borderColor: color + '44' }]}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Row({ icon, label, xp }: { icon: string; label: string; xp: number }) {
  return (
    <View style={styles.xpRow}>
      <Text style={styles.xpRowIcon}>{icon}</Text>
      <Text style={styles.xpRowLabel}>{label}</Text>
      <Text style={styles.xpRowValue}>+{xp} XP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 100 },
  levelCard: { backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.lg, alignItems: 'center', marginBottom: spacing.md, borderWidth: 1, borderColor: colors.xp + '33' },
  levelEmoji: { fontSize: 40 },
  levelNum: { color: colors.text, fontSize: 32, fontWeight: '800', marginTop: spacing.sm },
  levelXP: { color: colors.xp, fontSize: 16, fontWeight: '600', marginTop: 2 },
  xpBarBg: { width: '100%', height: 10, backgroundColor: colors.border, borderRadius: 5, overflow: 'hidden', marginTop: spacing.md },
  xpBarFill: { height: 10, backgroundColor: colors.xp, borderRadius: 5 },
  xpProgress: { color: colors.subtext, fontSize: 13, marginTop: spacing.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  statBox: { flex: 1, minWidth: '45%', backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', borderWidth: 1 },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  statLabel: { color: colors.subtext, fontSize: 12, marginTop: 2 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginBottom: spacing.sm },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  badgeCard: { width: '30%', flex: 1, minWidth: 90, borderRadius: radius.lg, padding: spacing.sm, alignItems: 'center', borderWidth: 1 },
  badgeUnlocked: { backgroundColor: colors.card, borderColor: colors.xp + '55' },
  badgeLocked: { backgroundColor: colors.cardAlt, borderColor: colors.border },
  badgeEmoji: { fontSize: 28 },
  badgeEmojiLocked: { opacity: 0.3 },
  badgeName: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 4, textAlign: 'center' },
  badgeNameLocked: { color: colors.subtext },
  badgeDesc: { color: colors.subtext, fontSize: 10, textAlign: 'center', marginTop: 2 },
  badgeDate: { color: colors.xp, fontSize: 9, marginTop: 4 },
  xpGuide: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md },
  xpGuideTitle: { color: colors.text, fontSize: 14, fontWeight: '700', marginBottom: spacing.sm },
  xpRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: spacing.sm },
  xpRowIcon: { fontSize: 14 },
  xpRowLabel: { flex: 1, color: colors.subtext, fontSize: 13 },
  xpRowValue: { color: colors.xp, fontWeight: '700', fontSize: 13 },
  xpGuideSub: { color: colors.subtext, fontSize: 11, marginTop: spacing.sm },
});
