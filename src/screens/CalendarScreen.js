import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import dayjs from 'dayjs';
import { Calendar } from 'react-native-calendars';
import { Colors } from '../theme/colors';
import { listAllTasksForCalendar, listTasksDueOn } from '../db/tasks';
import TaskCard from '../components/TaskCard';

export default function CalendarScreen() {
  const navigation = useNavigation();
  const [selected, setSelected] = useState(dayjs().format('YYYY-MM-DD'));
  const [dueTasks, setDueTasks] = useState([]);
  const [allDue, setAllDue] = useState([]);

  async function loadSelected(dateKey) {
    const t = await listTasksDueOn(dateKey);
    setDueTasks(t);
  }

  async function loadAllDue() {
    const t = await listAllTasksForCalendar();
    setAllDue(t);
  }

  useFocusEffect(useCallback(() => {
    loadSelected(selected);
    loadAllDue();
  }, [selected]));

  const markedDates = useMemo(() => {
    const stats = {}; // { [dateKey]: { active: number, completed: number } }

    for (const t of allDue) {
      if (!t.dueAt) continue;
      const k = dayjs(t.dueAt).format('YYYY-MM-DD');
      if (!stats[k]) stats[k] = { active: 0, completed: 0 };
      if (t.status === 'completed') stats[k].completed += 1;
      else stats[k].active += 1;
    }

    const marks = {};
    for (const [k, v] of Object.entries(stats)) {
      const dots = [];
      if (v.active > 0) dots.push({ key: 'active', color: Colors.accent }); // red-ish
      if (v.completed > 0 && v.active === 0) {
        // all completed => show only green
        dots.push({ key: 'done', color: Colors.good });
      } else if (v.completed > 0 && v.active > 0) {
        // mixed => show both
        dots.push({ key: 'done', color: Colors.good });
      }

      marks[k] = { dots };
    }

    marks[selected] = {
      ...(marks[selected] || {}),
      selected: true,
      selectedColor: Colors.primary,
    };

    return marks;
  }, [allDue, selected]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
      <Text style={styles.h1}>Calendar</Text>

      <View style={styles.card}>
        <Calendar
          markingType="multi-dot"
          markedDates={markedDates}
          onDayPress={(d) => { setSelected(d.dateString); loadSelected(d.dateString); }}
          theme={{
            backgroundColor: Colors.card,
            calendarBackground: Colors.card,
            textSectionTitleColor: Colors.subtext,
            selectedDayBackgroundColor: Colors.primary,
            selectedDayTextColor: '#fff',
            todayTextColor: Colors.primary,
            dayTextColor: Colors.text,
            textDisabledColor: '#c9c9d6',
            dotColor: Colors.accent,
            selectedDotColor: '#fff',
            arrowColor: Colors.primary,
            monthTextColor: Colors.text,
            textDayFontWeight: '700',
            textMonthFontWeight: '900',
            textDayHeaderFontWeight: '800',
          }}
        />
      </View>

      <Text style={styles.sectionTitle}>Deadlines • {dayjs(selected).format('MMM D, YYYY')}</Text>

      {dueTasks.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No deadlines</Text>
          <Text style={styles.emptyBody}>Tasks with a due date will appear here.</Text>
        </View>
      ) : (
        dueTasks.map((t) => {
          const isDone = t.status === 'completed';
          const isOverdue = t.dueAt ? dayjs(t.dueAt).isBefore(dayjs(), 'minute') : false;

          let actionLabel = 'Focus';
          let actionDisabled = false;

          if (isDone) {
            actionLabel = 'Done';
            actionDisabled = true;
          } else if (isOverdue) {
            actionLabel = 'Overdue';
            actionDisabled = true;
          }

          return (
            <TaskCard
              key={t.id}
              task={t}
              onPress={() => navigation.navigate('TaskDetails', { taskId: t.id })}
              onFocus={() => navigation.navigate('Focus', { taskId: t.id })}
              actionLabel={actionLabel}
              actionDisabled={actionDisabled}
            />
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: '900', color: Colors.text, marginBottom: 12 },
  card: { backgroundColor: Colors.card, borderRadius: 20, padding: 10, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { marginTop: 14, marginBottom: 10, fontSize: 14, fontWeight: '900', color: Colors.text },
  empty: { backgroundColor: Colors.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: Colors.text },
  emptyBody: { marginTop: 6, fontSize: 13, color: Colors.subtext, fontWeight: '700' }
});
