import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Pressable, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { Task, Priority, XP_PER_PRIORITY } from '../types';
import { format } from 'date-fns';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const PRIORITY_LABEL: Record<Priority, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const PRIORITY_COLOR: Record<Priority, string> = { low: colors.low, medium: colors.medium, high: colors.high };

export default function TodayScreen() {
  const { tasks, goals, addTask, completeTask, deleteTask } = useApp();
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.date === today).sort((a, b) => {
    const order: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [goalId, setGoalId] = useState<string | undefined>();

  const openModal = () => { setTitle(''); setDesc(''); setPriority('medium'); setGoalId(undefined); setModal(true); };

  const save = async () => {
    if (!title.trim()) return;
    const task: Task = {
      id: uuid(),
      title: title.trim(),
      description: desc.trim() || undefined,
      completed: false,
      date: today,
      goalId,
      priority,
      xpReward: XP_PER_PRIORITY[priority],
      createdAt: new Date().toISOString(),
    };
    await addTask(task);
    setModal(false);
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Task', 'Remove this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteTask(id) },
    ]);
  };

  const completed = todayTasks.filter(t => t.completed);
  const pending = todayTasks.filter(t => !t.completed);
  const totalXP = completed.reduce((s, t) => s + t.xpReward, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{format(new Date(), 'EEEE')}</Text>
          <Text style={styles.subtitle}>{format(new Date(), 'MMMM d, yyyy')}</Text>
        </View>
        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>⚡{totalXP} XP earned</Text>
        </View>
      </View>

      {/* Progress bar */}
      {todayTasks.length > 0 && (
        <View style={styles.progressWrap}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${(completed.length / todayTasks.length) * 100}%` }]} />
          </View>
          <Text style={styles.progressLabel}>{completed.length}/{todayTasks.length} done</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.list}>
        {pending.length > 0 && (
          <>
            <Text style={styles.groupLabel}>To Do</Text>
            {pending.map(task => <TaskCard key={task.id} task={task} onComplete={() => completeTask(task.id)} onDelete={() => confirmDelete(task.id)} />)}
          </>
        )}
        {completed.length > 0 && (
          <>
            <Text style={styles.groupLabel}>Completed</Text>
            {completed.map(task => <TaskCard key={task.id} task={task} onComplete={() => {}} onDelete={() => confirmDelete(task.id)} />)}
          </>
        )}
        {todayTasks.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No tasks for today</Text>
            <Text style={styles.emptySub}>Tap + to add your first task</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={openModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modal} transparent animationType="slide">
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable style={styles.overlay} onPress={() => setModal(false)} />
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Add Task</Text>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.input}
                placeholder="Task title..."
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

              <Text style={styles.fieldLabel}>Priority</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map(p => (
                  <TouchableOpacity
                    key={p}
                    style={[styles.priorityBtn, priority === p && { backgroundColor: PRIORITY_COLOR[p] + '33', borderColor: PRIORITY_COLOR[p] }]}
                    onPress={() => setPriority(p)}
                  >
                    <Text style={[styles.priorityBtnText, priority === p && { color: PRIORITY_COLOR[p] }]}>
                      {PRIORITY_LABEL[p]} (+{XP_PER_PRIORITY[p]}xp)
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {goals.length > 0 && (
                <>
                  <Text style={styles.fieldLabel}>Link to Goal (optional)</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
                    <TouchableOpacity
                      style={[styles.goalChip, !goalId && styles.goalChipActive]}
                      onPress={() => setGoalId(undefined)}
                    >
                      <Text style={styles.goalChipText}>None</Text>
                    </TouchableOpacity>
                    {goals.map(g => (
                      <TouchableOpacity
                        key={g.id}
                        style={[styles.goalChip, goalId === g.id && styles.goalChipActive, { borderColor: g.color }]}
                        onPress={() => setGoalId(g.id)}
                      >
                        <Text style={styles.goalChipText}>{g.icon} {g.title}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              <TouchableOpacity style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]} onPress={save} disabled={!title.trim()}>
                <Text style={styles.saveBtnText}>Add Task</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function TaskCard({ task, onComplete, onDelete }: { task: Task; onComplete: () => void; onDelete: () => void }) {
  const pColor = PRIORITY_COLOR[task.priority];
  return (
    <View style={[styles.taskCard, task.completed && styles.taskCardDone]}>
      <TouchableOpacity style={[styles.checkbox, task.completed && { backgroundColor: colors.success, borderColor: colors.success }]} onPress={onComplete}>
        {task.completed && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>
      <View style={styles.taskBody}>
        <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>{task.title}</Text>
        {task.description ? <Text style={styles.taskDesc}>{task.description}</Text> : null}
        <View style={styles.taskMeta}>
          <View style={[styles.priorityTag, { backgroundColor: pColor + '22', borderColor: pColor }]}>
            <Text style={[styles.priorityTagText, { color: pColor }]}>{task.priority}</Text>
          </View>
          <Text style={styles.taskXP}>⚡{task.xpReward} XP</Text>
        </View>
      </View>
      <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
        <Text style={styles.deleteText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, paddingTop: spacing.lg },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: colors.subtext, fontSize: 13, marginTop: 2 },
  xpBadge: { backgroundColor: colors.xp + '22', borderColor: colors.xp, borderWidth: 1, borderRadius: radius.xl, paddingHorizontal: 12, paddingVertical: 6 },
  xpText: { color: colors.xp, fontSize: 12, fontWeight: '700' },
  progressWrap: { paddingHorizontal: spacing.md, marginBottom: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressBg: { flex: 1, height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.success, borderRadius: 3 },
  progressLabel: { color: colors.subtext, fontSize: 12 },
  list: { padding: spacing.md, paddingBottom: 100 },
  groupLabel: { color: colors.subtext, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm, marginTop: spacing.xs },
  taskCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm, gap: spacing.sm },
  taskCardDone: { opacity: 0.6 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkmark: { color: '#fff', fontWeight: '700', fontSize: 13 },
  taskBody: { flex: 1 },
  taskTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  taskTitleDone: { textDecorationLine: 'line-through', color: colors.subtext },
  taskDesc: { color: colors.subtext, fontSize: 13, marginTop: 2 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 6 },
  priorityTag: { borderRadius: radius.sm, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2 },
  priorityTagText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  taskXP: { color: colors.xp, fontSize: 11, fontWeight: '600' },
  deleteBtn: { padding: 4 },
  deleteText: { color: colors.subtext, fontSize: 16 },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.md },
  emptySub: { color: colors.subtext, fontSize: 14, marginTop: spacing.xs },
  fab: { position: 'absolute', bottom: 90, right: spacing.lg, width: 56, height: 56, borderRadius: 28, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', elevation: 6 },
  fabText: { color: '#fff', fontSize: 28, lineHeight: 32 },
  overlay: { flex: 1, backgroundColor: '#00000088' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.md },
  input: { backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.sm, color: colors.text, marginBottom: spacing.sm, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  inputMulti: { minHeight: 70, textAlignVertical: 'top' },
  fieldLabel: { color: colors.subtext, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.xs },
  priorityRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  priorityBtn: { flex: 1, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.sm, alignItems: 'center' },
  priorityBtnText: { color: colors.subtext, fontSize: 11, fontWeight: '600' },
  goalChip: { borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8, marginRight: spacing.sm },
  goalChipActive: { backgroundColor: colors.primary + '33', borderColor: colors.primary },
  goalChipText: { color: colors.text, fontSize: 13 },
  saveBtn: { backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.md, alignItems: 'center', marginTop: spacing.sm },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
