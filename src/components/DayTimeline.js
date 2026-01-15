import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';

const HOUR_HEIGHT = 56; // pixels per hour (scrollable)

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

export default function DayTimeline({ dateKey, sessions }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.header}>Timeline • {dayjs(dateKey).format('MMM D, YYYY')}</Text>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.grid}>
          {Array.from({ length: 24 }).map((_, i) => (
            <View key={i} style={styles.hourRow}>
              <Text style={styles.hourLabel}>{String(i).padStart(2, '0')}:00</Text>
              <View style={styles.hourLine} />
            </View>
          ))}

          {sessions.map((s) => {
            const start = dayjs(s.startAt);
            const end = dayjs(s.endAt);
            const startMin = start.hour() * 60 + start.minute();
            const endMin = end.hour() * 60 + end.minute();
            const top = (startMin / 60) * HOUR_HEIGHT;
            const height = clamp(((endMin - startMin) / 60) * HOUR_HEIGHT, 18, 24 * HOUR_HEIGHT);

            return (
              <View
                key={s.id}
                style={[
                  styles.block,
                  {
                    top,
                    height,
                    backgroundColor: s.color || Colors.primarySoft,
                  },
                ]}
              >
                <Text style={styles.blockTitle} numberOfLines={1}>{s.title}</Text>
                <Text style={styles.blockMeta}>{start.format('h:mm A')}–{end.format('h:mm A')}</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  header: { padding: 12, fontWeight: '900', color: Colors.text, borderBottomWidth: 1, borderBottomColor: Colors.border },
  scroll: { maxHeight: 420 },
  grid: { position: 'relative', paddingLeft: 12, paddingRight: 12, paddingTop: 8 },
  hourRow: { height: HOUR_HEIGHT, flexDirection: 'row', alignItems: 'center' },
  hourLabel: { width: 60, fontSize: 12, color: Colors.subtext, fontWeight: '700' },
  hourLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  block: {
    position: 'absolute',
    left: 80,
    right: 12,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  blockTitle: { fontSize: 12, fontWeight: '900', color: Colors.text },
  blockMeta: { marginTop: 2, fontSize: 11, color: Colors.subtext, fontWeight: '700' }
});
