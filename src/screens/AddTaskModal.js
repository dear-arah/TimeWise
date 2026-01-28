import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform, Alert } from 'react-native';
import dayjs from 'dayjs';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors, PastelPalette } from '../theme/colors';
import { createTask } from '../db/tasks';
import * as Notifications from 'expo-notifications';

const categories = ['personal', 'school', 'work', 'church', 'others'];

function clampToNow(date) {
  const now = new Date();
  return date.getTime() < now.getTime() ? now : date;
}

export default function AddTaskModal({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(2); // 1 high, 2 medium, 3 low
  const [dueDate, setDueDate] = useState(null); // Date | null
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [color, setColor] = useState(PastelPalette[0]);
  const [category, setCategory] = useState('personal');
  const [saving, setSaving] = useState(false);

  const dueLabel = useMemo(() => {
    if (!dueDate) return 'No deadline';
    return dayjs(dueDate).format('MMM D, YYYY h:mm A');
  }, [dueDate]);

  function openDatePicker() {
    setShowDatePicker(true);
  }

  function openTimePicker() {
    if (!dueDate) {
      Alert.alert('Set a date first', 'Pick a due date before selecting a time.');
      return;
    }
    setShowTimePicker(true);
  }

  function onPickDate(_, selected) {
    setShowDatePicker(false);
    if (!selected) return;

    // Restrict to today or later (past dates are not allowed).
    const todayStart = dayjs().startOf('day');
    const pickedStart = dayjs(selected).startOf('day');
    if (pickedStart.isBefore(todayStart)) {
      Alert.alert('Invalid date', 'Due dates cannot be set in the past.');
      return;
    }

    // Preserve time if already set; otherwise default to now + 30 mins (rounded).
    const base = dueDate ? new Date(dueDate) : new Date();
    const next = new Date(selected);
    next.setHours(base.getHours(), base.getMinutes(), 0, 0);

    // If picked date is today and time is earlier than now, clamp.
    const adjusted = clampToNow(next);
    setDueDate(adjusted);
  }

  function onPickTime(_, selected) {
    setShowTimePicker(false);
    if (!selected || !dueDate) return;

    const next = new Date(dueDate);
    next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);

    // If the due date+time ends up in the past, clamp to now.
    const adjusted = clampToNow(next);
    if (adjusted.getTime() !== next.getTime()) {
      Alert.alert('Invalid time', 'Due time cannot be set in the past.');
    }
    setDueDate(adjusted);
  }

  async function save() {
    if (!title.trim() || saving) return;
    setSaving(true);

    let dueISO = null;
    let notificationId = null;

    if (dueDate) {
      const now = new Date();
      if (dueDate.getTime() < now.getTime()) {
        Alert.alert('Invalid deadline', 'Due date and time must be in the future.');
        setSaving(false);
        return;
      }
      dueISO = dueDate.toISOString();

      // Schedule a local notification at due time (device-only).
      try {
        notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'TimeWise • Task Due',
            body: title.trim(),
          },
          trigger: dueDate,
        });
      } catch (_) {}
    }

    await createTask({ title, description, priority, dueAt: dueISO, color, category, notificationId });
    setSaving(false);
    navigation.goBack();
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 26 }}>
      <Text style={styles.h1}>Create Task</Text>

      <Text style={styles.label}>Title</Text>
      <TextInput value={title} onChangeText={setTitle} style={styles.input} placeholder="Task title" placeholderTextColor={Colors.subtext} />

      <Text style={styles.label}>Description (optional)</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 96 }]}
        placeholder="Notes"
        placeholderTextColor={Colors.subtext}
        multiline
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.row}>
        {[{v:1, t:'High'},{v:2,t:'Medium'},{v:3,t:'Low'}].map((p) => (
          <Pressable key={p.v} onPress={() => setPriority(p.v)} style={[styles.chip, priority === p.v && styles.chipActive]}>
            <Text style={[styles.chipText, priority === p.v && styles.chipTextActive]}>{p.t}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Due date & time</Text>
      <View style={[styles.row, { gap: 12 }]}>
        <Pressable onPress={openDatePicker} style={styles.pickerBtn}>
          <Text style={styles.pickerBtnText}>Pick date</Text>
        </Pressable>
        <Pressable onPress={openTimePicker} style={styles.pickerBtn}>
          <Text style={styles.pickerBtnText}>Pick time</Text>
        </Pressable>
      </View>

      <View style={styles.deadlineCard}>
        <Text style={styles.deadlineLabel}>Selected deadline</Text>
        <Text style={styles.deadlineValue}>{dueLabel}</Text>
        {!!dueDate && (
          <Pressable onPress={() => setDueDate(null)} style={styles.clearBtn}>
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        )}
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}  // prevents past dates
          onChange={onPickDate}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onPickTime}
        />
      )}

      <Text style={styles.label}>Color</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {PastelPalette.map((c) => (
          <Pressable key={c} onPress={() => setColor(c)} style={[styles.colorSwatch, { backgroundColor: c }, color === c && styles.colorActive]} />
        ))}
      </View>

      <Text style={styles.label}>Category</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {categories.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)} style={[styles.chip, category === c && styles.chipActive]}>
            <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={save} style={[styles.saveBtn, { opacity: title.trim() ? 1 : 0.5 }]}>
        <Text style={styles.saveText}>{saving ? 'Saving…' : 'Save Task'}</Text>
      </Pressable>

      <Text style={styles.note}>Runs offline • Data saved on device</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: '900', color: Colors.text, marginBottom: 12 },
  label: { marginTop: 12, fontSize: 12, fontWeight: '900', color: Colors.subtext },
  input: { marginTop: 8, backgroundColor: Colors.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: Colors.border, color: Colors.text, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'center' },

  chip: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 999, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primarySoft, borderColor: Colors.primary },
  chipText: { fontWeight: '900', color: Colors.subtext },
  chipTextActive: { color: Colors.secondary},

  pickerBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 999, borderColor: Colors.secondary, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  pickerBtnText: { color: Colors.secondary, fontWeight: '900' },

  deadlineCard: { marginTop: 10, backgroundColor: Colors.card, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: Colors.border },
  deadlineLabel: { fontSize: 12, color: Colors.subtext, fontWeight: '900' },
  deadlineValue: { marginTop: 6, fontSize: 14, color: Colors.text, fontWeight: '900' },
  clearBtn: { marginTop: 10, alignSelf: 'flex-end' },
  clearText: { color: Colors.accent, fontWeight: '900' },

  colorSwatch: { width: 34, height: 34, borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
  colorActive: { borderColor: Colors.secondary, borderWidth: 1 },

  saveBtn: { marginTop: 18, backgroundColor: Colors.secondary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  saveText: { color: 'white', fontWeight: '900' },
  note: { marginTop: 14, textAlign: 'center', color: Colors.subtext, fontWeight: '700' },
});
