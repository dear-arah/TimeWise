import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';
import MonthStrip from '../components/MonthStrip';
import StatCard from '../components/StatCard';
import TimeBlockTimeline from '../components/TimeBlockTimeline';
import { listCompletedTasksInMonth } from '../db/tasks';
import { listSessionsForDate, listSessionsInMonth } from '../db/sessions';

function msToHours(ms) {
  return (ms / 3600000);
}

export default function ProgressScreen() {
  const [monthKey, setMonthKey] = useState(dayjs().format('YYYY-MM'));
  const [completed, setCompleted] = useState([]);
  const [monthSessions, setMonthSessions] = useState([]);
  const [dateKey, setDateKey] = useState(dayjs().format('YYYY-MM-DD'));
  const [daySessions, setDaySessions] = useState([]);

  async function loadMonth() {
    const [c, s] = await Promise.all([
      listCompletedTasksInMonth(monthKey),
      listSessionsInMonth(monthKey),
    ]);
    setCompleted(c);
    setMonthSessions(s);
  }

  async function loadDay() {
    const ds = await listSessionsForDate(dateKey);
    setDaySessions(ds);
  }

  useFocusEffect(useCallback(() => {
    loadMonth();
    loadDay();
  }, [monthKey, dateKey]));

  const totalFocusMs = useMemo(() => {
    return monthSessions.reduce((sum, r) => sum + (Number(r.durationMs || 0)), 0);
  }, [monthSessions]);

  const totalHours = useMemo(() => msToHours(totalFocusMs), [totalFocusMs]);

  function prevMonth() {
    setMonthKey(dayjs(monthKey + '-01').subtract(1, 'month').format('YYYY-MM'));
  }
  function nextMonth() {
    setMonthKey(dayjs(monthKey + '-01').add(1, 'month').format('YYYY-MM'));
  }
  function prevDay() {
    setDateKey(dayjs(dateKey).subtract(1, 'day').format('YYYY-MM-DD'));
  }
  function nextDay() {
    setDateKey(dayjs(dateKey).add(1, 'day').format('YYYY-MM-DD'));
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: Colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
      <Text style={styles.h1}>Progress</Text>

      <MonthStrip monthKey={monthKey} onPrev={prevMonth} onNext={nextMonth} />

      <View style={styles.statRow}>
        <StatCard label="Tasks Completed" value={completed.length} />
        <View style={{ width: 12 }} />
        <StatCard label="Focus Time" value={totalHours.toFixed(1)} suffix="hrs" />
      </View>

      <Text style={styles.sectionTitle}>Daily Timeline</Text>
      <View style={styles.dayNav}>
        <Pressable onPress={prevDay} style={styles.dayBtn}><Text style={styles.dayBtnText}>‹</Text></Pressable>
        <Text style={styles.dayLabel}>{dayjs(dateKey).format('MMM D, YYYY')}</Text>
        <Pressable onPress={nextDay} style={styles.dayBtn}><Text style={styles.dayBtnText}>›</Text></Pressable>
      </View>

      <TimeBlockTimeline dateKey={dateKey} sessions={daySessions} />

      <Text style={styles.sectionTitle}>Completed Tasks (Month)</Text>
      {completed.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No completions yet</Text>
          <Text style={styles.emptyBody}>Complete focused tasks to populate analytics.</Text>
        </View>
      ) : (
        completed.slice(0, 15).map((t) => (
          <View key={t.id} style={[styles.completedCard, { borderLeftColor: t.color || Colors.primarySoft }]}>
            <View style={styles.completedRow}>
              <View style={[styles.colorSwatchSmall, { backgroundColor: t.color || Colors.primarySoft }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.completedTitle} numberOfLines={1}>{t.title}</Text>
                <Text style={styles.completedMeta}>
                  {dayjs(t.completedAt).format('MMM D, h:mm A')} • {msToHours(t.totalFocusMs).toFixed(2)} hrs
                </Text>
              </View>
            </View>
          </View>
        ))
      )}

      <Text style={styles.footnote}>
        Note: This prototype tracks focus sessions and aggregates them per month and per day.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: '900', color: Colors.text, marginBottom: 12 },
  statRow: { flexDirection: 'row', marginBottom: 16 },
  sectionTitle: { marginTop: 16, marginBottom: 10, fontSize: 14, fontWeight: '900', color: Colors.secondary },
  dayNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  dayBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primarySoft, borderColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  dayBtnText: { fontSize: 22, fontWeight: '900', color: Colors.secondary, marginBottom: 8 },
  dayLabel: { fontSize: 14, fontWeight: '900', color: Colors.text },
  empty: { backgroundColor: Colors.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: Colors.text },
  emptyBody: { marginTop: 6, fontSize: 13, color: Colors.subtext, fontWeight: '700' },
  completedCard: { backgroundColor: Colors.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 8, marginBottom: 10 },
    completedRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    colorSwatchSmall: { width: 14, height: 14, borderRadius: 2, borderWidth: 1, borderColor: Colors.border },
  completedTitle: { fontSize: 14, fontWeight: '900', color: Colors.text },
  completedMeta: { marginTop: 4, fontSize: 12, fontWeight: '700', color: Colors.subtext },
  footnote: { marginTop: 16, fontSize: 11, color: Colors.subtext, fontWeight: '700', lineHeight: 16 }
});
