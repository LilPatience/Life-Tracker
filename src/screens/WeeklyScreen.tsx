import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Pressable, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { Task, Priority, XP_PER_PRIORITY } from '../types';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const PRIORITY_COLOR: Record<Priority, string> = { low: colors.low, medium: colors.medium, high: colors.high };

export default function WeeklyScreen() {
  const { tasks, goals, addTask, completeTask, deleteTask } = useApp();
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }); // Monday
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const [selectedDay, setSelectedDay] = useState(new Date());
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [goalId, setGoalId] = useState<string | undefined>();

  const dateKey = (d: Date) => d.toISOString().split('T')[0];
  const tasksForDay = (d: Date) => tasks.filter(t => t.date === dateKey(d));
  const today = dateKey(new Date());

  const openModal = (d: Date) => {
    setSelectedDay(d);
    setTitle('');
    setPriority('medium');
    setGoalId(undefined);
    setModal(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    const task: Task = {
      id: uuid(),
      title: title.trim(),
      completed: false,
      date: dateKey(selectedDay),
      goalId,
      priority,
      xpReward: XP_PER_PRIORITY[priority],
      createdAt: new Date().toISOString(),
    };
    await addTask(task);
    setModal(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Weekly Planner</Text>
      <Text style={styles.subheader}>{format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d, yyyy')}</Text>

      <ScrollView contentContainerStyle={styles.content}>
        {days.map(day => {
          const dayTasks = tasksForDay(day);
          const done = dayTasks.filter(t => t.completed).length;
          const isToday = dateKey(day) === today;

          return (
            <View key={dateKey(day)} style={[styles.dayCard, isToday && styles.dayCardToday]}>
              {/* Day header */}
              <View style={styles.dayHeader}>
                <View style={styles.dayMeta}>
                  <Text style={[styles.dayName, isToday && { color: colors.primary }]}>
                    {format(day, 'EEE')}
                  </Text>
                  <View style={[styles.dayNum, isToday && { backgroundColor: colors.primary }]}>
                    <Text style={[styles.dayNumText, isToday && { color: '#fff' }]}>{format(day, 'd')}</Text>
                  </View>
                </View>
                <View style={styles.dayRight}>
                  {dayTasks.length > 0 && (
                    <Text style={styles.dayCount}>{done}/{dayTasks.length}</Text>
                  )}
                  <TouchableOpacity style={styles.addBtn} onPress={() => openModal(day)}>
                    <Text style={styles.addBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Tasks */}
              {dayTasks.map(task => (
                <TouchableOpacity
                  key={task.id}
                  style={styles.taskRow}
                  onPress={() => completeTask(task.id)}
                  onLongPress={() => Alert.alert('Delete', `Delete "${task.title}"?`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive', onPress: () => deleteTask(task.id) },
                  ])}
                >
                  <View style={[styles.taskDot, { backgroundColor: task.completed ? colors.success : PRIORITY_COLOR[task.priority] }]} />
                  <Text style={[styles.taskText, task.completed && styles.taskDone]}>{task.title}</Text>
                  <Text style={styles.taskXP}>⚡{task.xpReward}</Text>
                </TouchableOpacity>
              ))}

              {dayTasks.length === 0 && (
                <Text style={styles.emptyDay}>Tap + to plan this day</Text>
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={styles.overlay} onPress={() => setModal(false)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>Add to {format(selectedDay, 'EEEE, MMM d')}</Text>
          <TextInput
            style={styles.input}
            placeholder="Task title..."
            placeholderTextColor={colors.subtext}
            value={title}
            onChangeText={setTitle}
            autoFocus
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
                  {p} (+{XP_PER_PRIORITY[p]}xp)
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {goals.length > 0 && (
            <>
              <Text style={styles.fieldLabel}>Link Goal</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
                <TouchableOpacity style={[styles.goalChip, !goalId && styles.goalChipActive]} onPress={() => setGoalId(undefined)}>
                  <Text style={styles.goalChipText}>None</Text>
                </TouchableOpacity>
                {goals.map(g => (
                  <TouchableOpacity key={g.id} style={[styles.goalChip, goalId === g.id && styles.goalChipActive, { borderColor: g.color }]} onPress={() => setGoalId(g.id)}>
                    <Text style={styles.goalChipText}>{g.icon} {g.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}
          <TouchableOpacity style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]} onPress={save} disabled={!title.trim()}>
            <Text style={styles.saveBtnText}>Add Task</Text>
          </TouchableOpacity>
        </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { color: colors.text, fontSize: 24, fontWeight: '800', padding: spacing.md, paddingBottom: 4 },
  subheader: { color: colors.subtext, fontSize: 13, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  content: { padding: spacing.md, paddingBottom: 100 },
  dayCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  dayCardToday: { borderColor: colors.primary + '66' },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  dayMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dayName: { color: colors.subtext, fontSize: 13, fontWeight: '600', width: 36 },
  dayNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cardAlt },
  dayNumText: { color: colors.text, fontWeight: '700', fontSize: 13 },
  dayRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dayCount: { color: colors.subtext, fontSize: 12 },
  addBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primary + '33', alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: colors.primary, fontSize: 18, lineHeight: 22 },
  taskRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5, gap: spacing.sm },
  taskDot: { width: 7, height: 7, borderRadius: 3.5 },
  taskText: { flex: 1, color: colors.text, fontSize: 14 },
  taskDone: { textDecorationLine: 'line-through', color: colors.subtext },
  taskXP: { color: colors.xp, fontSize: 11 },
  emptyDay: { color: colors.subtext, fontSize: 12, paddingLeft: spacing.sm },
  overlay: { flex: 1, backgroundColor: '#00000088' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.md },
  input: { backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.sm, color: colors.text, marginBottom: spacing.md, fontSize: 15, borderWidth: 1, borderColor: colors.border },
  fieldLabel: { color: colors.subtext, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.xs },
  priorityRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  priorityBtn: { flex: 1, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.sm, alignItems: 'center' },
  priorityBtnText: { color: colors.subtext, fontSize: 11, fontWeight: '600' },
  goalChip: { borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 8, marginRight: spacing.sm },
  goalChipActive: { backgroundColor: colors.primary + '33', borderColor: colors.primary },
  goalChipText: { color: colors.text, fontSize: 13 },
  saveBtn: { backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.md, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
