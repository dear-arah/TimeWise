import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import TaskCard from '../components/TaskCard';
import AvatarWidget from '../components/AvatarWidget';
import { listActiveTasks } from '../db/tasks';
import { getSetting } from '../db/settings';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [tasks, setTasks] = useState([]);
  const [points, setPoints] = useState('0');
  const [streakCount, setStreakCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    const [t, p, streak] = await Promise.all([
      listActiveTasks(),
      getSetting('points'),
      getSetting('streakCount'),
    ]);
    setTasks(t);
    setPoints(p || '0');
    setStreakCount(Number(streak || 0));
  }

  useFocusEffect(useCallback(() => { load(); }, []));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.pointsPill}>
          <Text style={styles.pointsText}>🪙 {Number(points).toLocaleString()}</Text>
        </View>

        <Pressable style={styles.bell}>
          <Text style={styles.bellText}>🔔</Text>
        </Pressable>
      </View>

      <AvatarWidget
        points={points}
        streakCount={streakCount}
        onViewProgress={() => navigation.navigate('Progress')}
      />

      <Text style={styles.prompt}>What do you want to focus on today?</Text>

      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => navigation.navigate('TaskDetails', { taskId: item.id })}
            onFocus={() => navigation.navigate('Focus', { taskId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyBody}>Tap the ＋ button to add one.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, padding: 16 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  pointsPill: { backgroundColor: Colors.primarySoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: Colors.border },
  pointsText: { fontWeight: '900', color: Colors.text },
  bell: { width: 42, height: 42, borderRadius: 21, backgroundColor: Colors.card, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  bellText: { fontSize: 18 },
  prompt: { marginTop: 14, marginBottom: 12, fontSize: 14, fontWeight: '900', color: Colors.text },
  empty: { backgroundColor: Colors.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border },
  emptyTitle: { fontSize: 16, fontWeight: '900', color: Colors.text },
  emptyBody: { marginTop: 6, fontSize: 13, color: Colors.subtext, fontWeight: '700' }
});
