import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, Pressable, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, spacing, radius } from '../theme';
import { Habit, GOAL_COLORS, GOAL_ICONS } from '../types';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';

const HABIT_COLORS = GOAL_COLORS;
const HABIT_ICONS = ['🏃', '💧', '📚', '🧘', '💪', '🥗', '😴', '🎯', '✍️', '🎨'];

export default function StreaksScreen() {
  const { habits, addHabit, deleteHabit, markHabitToday } = useApp();
  const today = new Date().toISOString().split('T')[0];

  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [icon, setIcon] = useState(HABIT_ICONS[0]);

  const openModal = () => { setName(''); setColor(HABIT_COLORS[0]); setIcon(HABIT_ICONS[0]); setModal(true); };

  const save = async () => {
    if (!name.trim()) return;
    const habit: Habit = {
      id: uuid(),
      name: name.trim(),
      color,
      icon,
      currentStreak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    await addHabit(habit);
    setModal(false);
  };

  const confirmDelete = (id: string) => {
    Alert.alert('Delete Habit', 'Remove this habit and all its streak data?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteHabit(id) },
    ]);
  };

  // Last 7 days for calendar dots
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return d.toISOString().split('T')[0];
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Habits & Streaks</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openModal}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {habits.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🔥</Text>
            <Text style={styles.emptyTitle}>No habits yet</Text>
            <Text style={styles.emptySub}>Build streaks by tracking daily habits</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openModal}>
              <Text style={styles.emptyBtnText}>Add First Habit</Text>
            </TouchableOpacity>
          </View>
        ) : (
          habits.map(habit => {
            const doneToday = habit.completedDates.includes(today);
            return (
              <View key={habit.id} style={[styles.habitCard, { borderColor: doneToday ? habit.color : colors.border }]}>
                <View style={styles.habitTop}>
                  <View style={[styles.habitIcon, { backgroundColor: habit.color + '33' }]}>
                    <Text style={styles.habitIconText}>{habit.icon}</Text>
                  </View>
                  <View style={styles.habitInfo}>
                    <Text style={styles.habitName}>{habit.name}</Text>
                    <View style={styles.streakRow}>
                      <Text style={[styles.streakNum, { color: habit.color }]}>🔥 {habit.currentStreak}</Text>
                      <Text style={styles.streakLabel}> day streak</Text>
                      <Text style={styles.bestStreak}>  Best: {habit.bestStreak}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(habit.id)}>
                    <Text style={styles.deleteText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Last 7 days */}
                <View style={styles.calendarRow}>
                  {last7.map(dateStr => {
                    const done = habit.completedDates.includes(dateStr);
                    const isToday = dateStr === today;
                    return (
                      <View key={dateStr} style={styles.calDay}>
                        <Text style={styles.calDayLabel}>{getDayLetter(dateStr)}</Text>
                        <View style={[
                          styles.calDot,
                          done && { backgroundColor: habit.color },
                          isToday && !done && { borderColor: habit.color, borderWidth: 2 },
                        ]} />
                      </View>
                    );
                  })}
                </View>

                {/* Mark today */}
                <TouchableOpacity
                  style={[styles.markBtn, doneToday && { backgroundColor: habit.color + '33', borderColor: habit.color }]}
                  onPress={() => !doneToday && markHabitToday(habit.id)}
                  disabled={doneToday}
                >
                  <Text style={[styles.markBtnText, doneToday && { color: habit.color }]}>
                    {doneToday ? '✓ Done Today!' : 'Mark Done Today'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide">
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={styles.overlay} onPress={() => setModal(false)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>New Habit</Text>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <TextInput
            style={styles.input}
            placeholder="Habit name..."
            placeholderTextColor={colors.subtext}
            value={name}
            onChangeText={setName}
            returnKeyType="done"
            autoFocus
          />
          <Text style={styles.fieldLabel}>Color</Text>
          <View style={styles.colorRow}>
            {HABIT_COLORS.map(c => (
              <TouchableOpacity key={c} style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotActive]} onPress={() => setColor(c)} />
            ))}
          </View>
          <Text style={styles.fieldLabel}>Icon</Text>
          <View style={styles.iconRow}>
            {HABIT_ICONS.map(ic => (
              <TouchableOpacity key={ic} style={[styles.iconBtn, icon === ic && { backgroundColor: color + '44', borderColor: color }]} onPress={() => setIcon(ic)}>
                <Text style={styles.iconBtnText}>{ic}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: color }, !name.trim() && styles.saveBtnDisabled]} onPress={save} disabled={!name.trim()}>
            <Text style={styles.saveBtnText}>Create Habit</Text>
          </TouchableOpacity>
          </ScrollView>
        </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function getDayLetter(dateStr: string) {
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(dateStr + 'T12:00:00').getDay()];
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
  emptyBtn: { backgroundColor: colors.warning, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 12, marginTop: spacing.lg },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  habitCard: { backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md, borderWidth: 1 },
  habitTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  habitIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  habitIconText: { fontSize: 22 },
  habitInfo: { flex: 1 },
  habitName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  streakRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  streakNum: { fontSize: 15, fontWeight: '800' },
  streakLabel: { color: colors.subtext, fontSize: 13 },
  bestStreak: { color: colors.subtext, fontSize: 12 },
  deleteText: { color: colors.subtext, fontSize: 18, padding: 4 },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  calDay: { alignItems: 'center', gap: 4 },
  calDayLabel: { color: colors.subtext, fontSize: 10, fontWeight: '600' },
  calDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.border },
  markBtn: { backgroundColor: colors.cardAlt, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  markBtnText: { color: colors.subtext, fontWeight: '600', fontSize: 14 },
  overlay: { flex: 1, backgroundColor: '#00000088' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg },
  sheetTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: spacing.md },
  input: { backgroundColor: colors.bg, borderRadius: radius.md, padding: spacing.sm, color: colors.text, marginBottom: spacing.sm, fontSize: 15, borderWidth: 1, borderColor: colors.border },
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
