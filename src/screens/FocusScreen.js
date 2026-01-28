import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, BackHandler, Alert, Modal, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';
import { getTask, addFocusMs, markTaskCompleted, updateTask } from '../db/tasks';
import { startFocusSession, endFocusSession } from '../db/sessions';
import { getSetting, setSetting } from '../db/settings';
import { durationBonusPoints } from '../utils/points';
import { computeNextStreak } from '../utils/streak';
import { useKeepAwake } from 'expo-keep-awake';
import * as Notifications from 'expo-notifications';

function formatMs(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hh = Math.floor(total / 3600);
  const mm = Math.floor((total % 3600) / 60);
  const ss = total % 60;
  if (hh > 0) return `${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
  return `${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;
}

export default function FocusScreen() {
  useKeepAwake();
  const navigation = useNavigation();
  const route = useRoute();
  const taskId = route.params?.taskId;

  const [task, setTask] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const [sessionId, setSessionId] = useState(null);

  const [showCongrats, setShowCongrats] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const startAtRef = useRef(Date.now());
  const elapsedRef = useRef(0);
  const intervalRef = useRef(null);

  // Guard refs so navigation checks never use stale state
  const canExitRef = useRef(false);
  const removeGuardRef = useRef(null);

  useEffect(() => {
    (async () => {
      const t = await getTask(taskId);
      setTask(t);

      const todayKey = dayjs().format('YYYY-MM-DD');

      // Update streak based on day of first focus session
      const [lastFocusDateKey, streakCountRaw] = await Promise.all([
        getSetting('lastFocusDateKey'),
        getSetting('streakCount'),
      ]);

      const next = computeNextStreak({
        lastFocusDateKey: lastFocusDateKey || null,
        currentStreakCount: Number(streakCountRaw || 0),
        todayKey,
      });

      await setSetting('streakCount', String(next.streakCount));
      await setSetting('lastFocusDateKey', next.lastFocusDateKey);

      // Start session
      const startAtISO = new Date().toISOString();
      const sid = await startFocusSession(taskId, startAtISO, todayKey);
      setSessionId(sid);

      // Block leaving until completion (in-app + Android back)
      removeGuardRef.current = navigation.addListener('beforeRemove', (e) => {
        if (canExitRef.current) return;
        e.preventDefault();
        Alert.alert('Focus Mode', 'Finish or complete the task to exit.', [{ text: 'OK' }]);
      });

      const bh = BackHandler.addEventListener('hardwareBackPress', () => true);

      return () => {
        removeGuardRef.current?.();
        removeGuardRef.current = null;
        bh.remove();
      };
    })();
  }, [taskId, navigation]);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (!running) return;
      const ms = Date.now() - startAtRef.current;
      setElapsed(ms);
      elapsedRef.current = ms;
    }, 250);

    return () => clearInterval(intervalRef.current);
  }, [running]);

  async function completeTask() {
    if (!task) return;

    // Stop timer updates and close the focus session.
    setRunning(false);

    const durationMs = elapsedRef.current || (Date.now() - startAtRef.current);
    const endAtISO = new Date().toISOString();

    if (sessionId) {
      await endFocusSession(sessionId, endAtISO, durationMs);
    }

    await addFocusMs(task.id, durationMs);

    // Points:
    // +250 once ever for first completion, plus duration bonus each completed task.
    const [pointsRaw, firstAwardedRaw] = await Promise.all([
      getSetting('points'),
      getSetting('firstCompletionAwarded')
    ]);

    const curPoints = Number(pointsRaw || 0);
    const firstAwarded = Number(firstAwardedRaw || 0);

    let earned = durationBonusPoints(durationMs);
    if (!firstAwarded) {
      earned += 250;
      await setSetting('firstCompletionAwarded', '1');
    }

    await setSetting('points', String(curPoints + earned));
    setEarnedPoints(earned);

    // Mark task completed
    await markTaskCompleted(task.id, endAtISO);

    // Cancel scheduled notification (if any)
    try {
      if (task.notificationId) await Notifications.cancelScheduledNotificationAsync(task.notificationId);
      await updateTask(task.id, { notificationId: null });
    } catch (_) {}

    // IMPORTANT: flip the guard immediately via ref so navigation won't block
    canExitRef.current = true;

    // Now show congratulatory modal
    setShowCongrats(true);
  }

  function goHome() {
    // Remove guard immediately to avoid any "Finish or complete..." prompts
    canExitRef.current = true;
    removeGuardRef.current?.();
    removeGuardRef.current = null;

    setShowCongrats(false);

    // Reset stack to Main (Homepage). This fully exits Focus.
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  }

  if (!task) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.mode}>Focus Mode</Text>
      <Text style={styles.taskTitle} numberOfLines={2}>{task.title}</Text>
      {!!task.description && <Text style={styles.desc} numberOfLines={3}>{task.description}</Text>}

      <View style={[styles.timerCard, { borderLeftColor: task.color || Colors.primarySoft }]}>
        <Image source={require('../../assets/focus-icon.png')} style={{ width: 125, height: 100, alignSelf: 'center', marginBottom: 1 }} />
        <Text style={styles.timerText}>{formatMs(elapsed)}</Text>
        <Text style={styles.timerHint}>Timer is running. Minimize distractions.</Text>

        <View style={styles.row}>
          <Pressable onPress={() => setRunning(r => !r)} style={styles.secondaryBtn}>
            <Text style={styles.secondaryText}>{running ? 'Pause' : 'Resume'}</Text>
          </Pressable>
          <Pressable onPress={completeTask} style={styles.primaryBtn}>
            <Text style={styles.primaryText}>Task Complete</Text>
          </Pressable>
        </View>

      </View>

      <Modal visible={showCongrats} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Image source={require('../../assets/celebrate-icon.png')} style={{ width: 180, height: 220 }} />
            <Text style={styles.modalTitle}>Well done!</Text>
            <Text style={styles.modalBody}>Task Complete</Text>
            <View style={styles.modalPill}>
              <Text style={styles.modalPillText}>+{earnedPoints} points</Text>
            </View>

            <Pressable onPress={goHome} style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>Back to Home</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, padding: 16, justifyContent: 'center' },
  mode: { textAlign: 'center', fontSize: 12, color: Colors.secondary, fontWeight: '900', marginBottom: 10 },
  taskTitle: { textAlign: 'center', fontSize: 20, fontWeight: '900', color: Colors.text },
  desc: { textAlign: 'center', marginTop: 8, fontSize: 13, color: Colors.subtext, fontWeight: '700', lineHeight: 18 },
  timerCard: { marginTop: 22, backgroundColor: Colors.card, borderRadius: 22, padding: 16, borderWidth: 1, borderColor: Colors.border },
  timerText: { textAlign: 'center', fontSize: 48, fontWeight: '900', color: Colors.text, letterSpacing: 1 },
  timerHint: { marginTop: 8, textAlign: 'center', color: Colors.subtext, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 12, marginTop: 18 },
  primaryBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  primaryText: { color: 'white', fontWeight: '900' },
  secondaryBtn: { flex: 1, backgroundColor: Colors.primarySoft, borderRadius: 999, borderColor: Colors.secondary, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  secondaryText: { color: Colors.subtext, fontWeight: '800' },
  note: { marginTop: 14, fontSize: 11, color: Colors.subtext, fontWeight: '700', lineHeight: 16 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 360, backgroundColor: Colors.card, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  modalTitle: { fontSize: 20, fontWeight: '900', color: Colors.text },
  modalBody: { marginTop: 6, fontSize: 14, fontWeight: '800', color: Colors.subtext },
  modalPill: { marginTop: 14, backgroundColor: Colors.goodSoft, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: Colors.border },
  modalPillText: { color: Colors.good, fontWeight: '900' },
  modalBtn: { marginTop: 16, width: '100%', backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  modalBtnText: { color: 'white', fontWeight: '900' }
});
