import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { avatarLabel, avatarLevel } from '../utils/points';

export default function AvatarWidget({ points, streakCount, onViewProgress }) {
  const p = Number(points || 0);
  const { level, name, nextAt } = avatarLevel(p);
  const progress = Math.min(1, nextAt === 0 ? 1 : p / nextAt);

  return (
    <View style={styles.card}>
      <View style={styles.rowTop}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{avatarLabel(level)}</Text>
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{name}</Text>
            <Text style={styles.streak}>
              {streakCount > 0 ? `🔥 ${streakCount}-day streak` : '—'}
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.subtext}>
            {p} / {nextAt} points to next stage
          </Text>
        </View>
      </View>

      <Text onPress={onViewProgress} style={styles.viewProgress}>View Progress</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  rowTop: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatarCircle: {
    width: 66, height: 66, borderRadius: 33,
    backgroundColor: Colors.primarySoft,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border
  },
  avatarText: { fontSize: 28 },
  title: { fontSize: 16, fontWeight: '700', color: Colors.text },
  streak: { fontSize: 12, color: Colors.subtext },
  progressTrack: { height: 10, borderRadius: 10, backgroundColor: Colors.primarySoft, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: 10, borderRadius: 10, backgroundColor: Colors.primary },
  subtext: { marginTop: 6, fontSize: 12, color: Colors.subtext },
  viewProgress: { marginTop: 10, fontSize: 13, fontWeight: '700', color: Colors.primary, alignSelf: 'flex-end' }
});
