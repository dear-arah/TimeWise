import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { getSetting, setSetting } from '../db/settings';
import { exec } from '../db';

export default function AccountScreen() {
  const [name, setName] = useState('');

  useFocusEffect(useCallback(() => {
    (async () => {
      const n = await getSetting('username');
      setName(n || '');
    })();
  }, []));

  async function resetDemoData() {
    Alert.alert('Reset prototype data?', 'This clears tasks, sessions, and points.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await exec('DELETE FROM tasks');
          await exec('DELETE FROM focus_sessions');
          await setSetting('points', '0');
          await setSetting('streakCount', '0');
          await setSetting('lastFocusDateKey', '');
          await setSetting('firstCompletionAwarded', '0');
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.avatarCircle}>
          <Image source={require('../../assets/adaptive-icon.png')} style={{ width: 60, height: 70 }} />
        </View>
        <Text style={styles.name}>{name || '—'}</Text>
        <Text style={styles.subtitle}>Offline profile • stored on device</Text>

        <Pressable onPress={resetDemoData} style={styles.resetBtn}>
          <Text style={styles.resetText}>Reset Prototype Data</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, padding: 16, justifyContent: 'center' },
  card: { backgroundColor: Colors.card, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: Colors.border, alignItems: 'center' },
  avatarCircle: { width: 92, height: 92, borderRadius: 46, backgroundColor: Colors.primarySoft, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  name: { marginTop: 12, fontSize: 18, fontWeight: '900', color: Colors.text },
  subtitle: { marginTop: 6, fontSize: 12, fontWeight: '700', color: Colors.subtext },
  resetBtn: { marginTop: 18, backgroundColor: Colors.secondary, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, borderColor: Colors.border },
  resetText: { color: '#fff', fontWeight: '900' }
});
