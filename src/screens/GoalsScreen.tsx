import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Pressable, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { Goal, GOAL_COLORS, GOAL_ICONS } from '../types';
import { format } from 'date-fns';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

export default function GoalsScreen() {
  const { goals, tasks, addGoal, updateGoal, deleteGoal } = useApp();
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [color, setColor] = useState(GOAL_COLORS[0]);
  const [icon, setIcon] = useState(GOAL_ICONS[0]);
  const [targetDate, setTargetDate] = useState('');

  const openModal = () => { setTitle(''); setDesc(''); setColor(GOAL_COLORS[0]); setIcon(GOAL_ICONS[0]); setTargetDate(''); setModal(true); };

  const save = async () => {
    if (!title.trim()) return;
    const goal: Goal = {
      id: uuid(),
      title: title.trim(),
      description: desc.trim() || undefined,
      targetDate: targetDate.trim() || undefined,
      color,
      icon,
      linkedTaskIds: [],
      createdAt: new Date().toISOString(),
    };
    await addGoal(goal);
    setModal(false);
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Goal', 'Remove this goal?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteGoal(id) },
    ]);
  };

  const getProgress = (goal: Goal) => {
    const linked = tasks.filter(t => t.goalId === goal.id);
    if (linked.length === 0) return 0;
    return Math.round((linked.filter(t => t.completed).length / linked.length) * 100);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Goals</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openModal}>
          <Text style={styles.addBtnText}>+ New Goal</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {goals.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyTitle}>No goals yet</Text>
            <Text style={styles.emptySub}>Set a goal and track your progress</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openModal}>
              <Text style={styles.emptyBtnText}>Create First Goal</Text>
            </TouchableOpacity>
          </View>
        ) : (
          goals.map(goal => {
            const progress = getProgress(goal);
            const linkedTasks = tasks.filter(t => t.goalId === goal.id);
            const doneTasks = linkedTasks.filter(t => t.completed).length;
            return (
              <View key={goal.id} style={[styles.goalCard, { borderLeftColor: goal.color, borderLeftWidth: 4 }]}>
                <View style={styles.goalTop}>
                  <View style={[styles.goalIconWrap, { backgroundColor: goal.color + '33' }]}>
                    <Text style={styles.goalIcon}>{goal.icon}</Text>
                  </View>
                  <View style={styles.goalInfo}>
                    <Text style={styles.goalTitle}>{goal.title}</Text>
                    {goal.description ? <Text style={styles.goalDesc}>{goal.description}</Text> : null}
                    {goal.targetDate ? <Text style={styles.goalDate}>🗓 {goal.targetDate}</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(goal.id)}>
                    <Text style={styles.deleteText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Progress */}
                <View style={styles.progressRow}>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: goal.color }]} />
                  </View>
                  <Text style={[styles.progressPct, { color: goal.color }]}>{progress}%</Text>
                </View>

                <View style={styles.taskStats}>
                  <Text style={styles.taskStatText}>
                    {doneTasks}/{linkedTasks.length} linked tasks completed
                  </Text>
                  {progress === 100 && <Text style={styles.completedBadge}>🏆 Achieved!</Text>}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={styles.overlay} onPress={() => setModal(false)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>New Goal</Text>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TextInput
            style={styles.input}
            placeholder="Goal title..."
            placeholderTextColor={colors.subtext}
            value={title}
            onChangeText={setTitle}
            returnKeyType="next"
            autoFocus
          />
          <TextInput
            style={[styles.input, styles.inputMulti]}
            placeholder="Description (optional)..."
            placeholderTextColor={colors.subtext}
            value={desc}
            onChangeText={setDesc}
            multiline
            blurOnSubmit
            returnKeyType="done"
          />
          <TextInput
            style={styles.input}
            placeholder="Target date (e.g. Jun 30, 2026)"
            placeholderTextColor={colors.subtext}
            value={targetDate}
            onChangeText={setTargetDate}
            returnKeyType="done"
          />

          <Text style={styles.fieldLabel}>Color</Text>
          <View style={styles.colorRow}>
            {GOAL_COLORS.map(c => (
              <TouchableOpacity
                key={c}
                style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotActive]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>

          <Text style={styles.fieldLabel}>Icon</Text>
          <View style={styles.iconRow}>
            {GOAL_ICONS.map(ic => (
              <TouchableOpacity
                key={ic}
                style={[styles.iconBtn, icon === ic && { backgroundColor: color + '44', borderColor: color }]}
                onPress={() => setIcon(ic)}
              >
                <Text style={styles.iconBtnText}>{ic}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: color }, !title.trim() && styles.saveBtnDisabled]} onPress={save} disabled={!title.trim()}>
            <Text style={styles.saveBtnText}>Create Goal</Text>
          </TouchableOpacity>
          </ScrollView>
        </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  addBtn: { backgroundColor: colors.primary + '33', borderColor: colors.primary, borderWidth: 1, borderRadius: radius.xl, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  content: { padding: spacing.md, paddingBottom: 100 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.md },
  emptySub: { color: colors.subtext, fontSize: 14, marginTop: spacing.xs },
  emptyBtn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 12, marginTop: spacing.lg },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  goalCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
  goalTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.sm },
  goalIconWrap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  goalIcon: { fontSize: 22 },
  goalInfo: { flex: 1 },
  goalTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  goalDesc: { color: colors.subtext, fontSize: 13, marginTop: 2 },
  goalDate: { color: colors.subtext, fontSize: 12, marginTop: 4 },
  deleteText: { color: colors.subtext, fontSize: 18, padding: 4 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  progressBg: { flex: 1, height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  progressPct: { fontSize: 13, fontWeight: '700', minWidth: 36, textAlign: 'right' },
  taskStats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  taskStatText: { color: colors.subtext, fontSize: 12 },
  completedBadge: { fontSize: 12, fontWeight: '700', color: colors.xp },
  overlay: { flex: 1, backgroundColor: '#00000088' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.md },
  input: { backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.sm, color: colors.text, marginBottom: spacing.sm, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  inputMulti: { minHeight: 60, textAlignVertical: 'top' },
  fieldLabel: { color: colors.subtext, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.xs },
  colorRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorDotActive: { borderWidth: 3, borderColor: '#fff' },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  iconBtn: { width: 44, height: 44, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  iconBtnText: { fontSize: 22 },
  saveBtn: { borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
