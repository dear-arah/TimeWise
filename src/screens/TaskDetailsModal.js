import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';
import { deleteTask, getTask } from '../db/tasks';
import * as Notifications from 'expo-notifications';

export default function TaskDetailsModal({ route, navigation }) {
  const taskId = route.params?.taskId;
  const [task, setTask] = useState(null);

  useEffect(() => {
    (async () => {
      const t = await getTask(taskId);
      setTask(t);
    })();
  }, [taskId]);

  if (!task) return null;

  async function remove() {
    Alert.alert('Delete task?', 'This removes the task and its focus sessions.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            if (task.notificationId) await Notifications.cancelScheduledNotificationAsync(task.notificationId);
          } catch (_) {}
          await deleteTask(task.id);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={[styles.card, { borderLeftColor: task.color || Colors.primarySoft }]}>
        <Text style={styles.title}>{task.title}</Text>
        {!!task.description && <Text style={styles.body}>{task.description}</Text>}

        <View style={styles.row}>
          <Text style={styles.meta}>Category</Text>
          <Text style={styles.value}>{task.category}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.meta}>Priority</Text>
          <Text style={styles.value}>{task.priority === 1 ? 'High' : task.priority === 3 ? 'Low' : 'Medium'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.meta}>Created</Text>
          <Text style={styles.value}>{dayjs(task.createdAt).format('MMM D, YYYY')}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.meta}>Deadline</Text>
          <Text style={styles.value}>{task.dueAt ? dayjs(task.dueAt).format('MMM D, YYYY h:mm A') : 'None'}</Text>
        </View>
      </View>

      <Pressable onPress={() => navigation.navigate('Focus', { taskId: task.id })} style={styles.primaryBtn}>
        <Text style={styles.primaryText}>Start Focus</Text>
      </Pressable>

      <Pressable onPress={remove} style={styles.dangerBtn}>
        <Text style={styles.dangerText}>Delete Task</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, padding: 16 },
  card: { backgroundColor: Colors.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, borderLeftWidth: 8 },
  title: { fontSize: 18, fontWeight: '900', color: Colors.text },
  body: { marginTop: 10, fontSize: 14, color: Colors.subtext, fontWeight: '700', lineHeight: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  meta: { fontSize: 12, color: Colors.subtext, fontWeight: '900' },
  value: { fontSize: 12, color: Colors.text, fontWeight: '900' },
  primaryBtn: { marginTop: 14, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  primaryText: { color: 'white', fontWeight: '900' },
  dangerBtn: { marginTop: 10, backgroundColor: Colors.card, borderRadius: 999, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  dangerText: { color: Colors.accent, fontWeight: '900' },
});
