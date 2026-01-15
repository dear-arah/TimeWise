import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';

// Horizontal time-blocking view:
// X-axis: time (00:00 → 24:00)
// Y-axis: task labels (clipped)
const PX_PER_MIN = 1; // 1440px wide for 24h; enables accurate placement.

function minutesSinceStartOfDay(iso) {
  const d = dayjs(iso);
  return d.hour() * 60 + d.minute() + d.second() / 60;
}

export default function TimeBlockTimeline({ dateKey, sessions }) {
  const grouped = useMemo(() => {
    const byTask = new Map();
    for (const s of sessions) {
      const key = s.taskId;
      if (!byTask.has(key)) {
        byTask.set(key, { taskId: key, title: s.title, color: s.color || Colors.primarySoft, blocks: [] });
      }
      const g = byTask.get(key);
      g.blocks.push({
        id: s.id,
        startMin: minutesSinceStartOfDay(s.startAt),
        endMin: minutesSinceStartOfDay(s.endAt),
      });
    }

    // Sort rows by first block start time
    const rows = Array.from(byTask.values());
    rows.forEach(r => r.blocks.sort((a,b) => a.startMin - b.startMin));
    rows.sort((a,b) => (a.blocks[0]?.startMin ?? 0) - (b.blocks[0]?.startMin ?? 0));
    return rows;
  }, [sessions]);

  const width = 24 * 60 * PX_PER_MIN;

  return (
    <View style={styles.wrap}>
      <Text style={styles.header}>Time Blocking • {dayjs(dateKey).format('MMM D, YYYY')}</Text>

      <View style={styles.table}>
        {/* Left labels */}
        <View style={styles.leftCol}>
          <View style={styles.leftHeaderCell}>
            <Text style={styles.leftHeaderText}>Task</Text>
          </View>

          {grouped.length === 0 ? (
            <View style={styles.emptyLeft}>
              <Text style={styles.emptyText}>—</Text>
            </View>
          ) : (
            grouped.map((row) => (
              <View key={row.taskId} style={styles.leftRow}>
                <View style={[styles.colorDot, { backgroundColor: row.color }]} />
                <Text style={styles.leftRowText} numberOfLines={1}>{row.title}</Text>
              </View>
            ))
          )}
        </View>

        {/* Timeline area (horizontal) */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
          <View style={{ width }}>
            {/* X-axis */}
            <View style={styles.xAxis}>
              {Array.from({ length: 25 }).map((_, h) => (
                <View key={h} style={[styles.xTick, { left: h * 60 * PX_PER_MIN }]}>
                  <View style={styles.xLine} />
                  <Text style={styles.xLabel}>{String(h).padStart(2, '0')}:00</Text>
                </View>
              ))}
            </View>

            {/* Rows */}
            {grouped.length === 0 ? (
              <View style={styles.emptyTimeline}>
                <Text style={styles.emptyTimelineText}>No focus sessions for this day.</Text>
              </View>
            ) : (
              grouped.map((row) => (
                <View key={row.taskId} style={styles.timelineRow}>
                  {/* baseline */}
                  <View style={styles.baseline} />
                  {row.blocks.map((b) => {
                    const left = b.startMin * PX_PER_MIN;
                    const w = Math.max(6, (b.endMin - b.startMin) * PX_PER_MIN);
                    return (
                      <View
                        key={b.id}
                        style={[
                          styles.block,
                          {
                            left,
                            width: w,
                            backgroundColor: row.color,
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const ROW_H = 48;

const styles = StyleSheet.create({
  wrap: { backgroundColor: Colors.card, borderRadius: 18, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden' },
  header: { padding: 12, fontWeight: '900', color: Colors.text, borderBottomWidth: 1, borderBottomColor: Colors.border },

  table: { flexDirection: 'row' },

  leftCol: { width: 140, borderRightWidth: 1, borderRightColor: Colors.border },
  leftHeaderCell: { height: 42, justifyContent: 'center', paddingHorizontal: 10, backgroundColor: Colors.bg },
  leftHeaderText: { fontSize: 12, fontWeight: '900', color: Colors.subtext },

  leftRow: { height: ROW_H, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, gap: 8 },
  leftRowText: { flex: 1, fontSize: 12, fontWeight: '900', color: Colors.text },
  colorDot: { width: 10, height: 10, borderRadius: 3, borderWidth: 1, borderColor: Colors.border },

  xAxis: { height: 42, backgroundColor: Colors.bg },
  xTick: { position: 'absolute', top: 0, width: 60 * PX_PER_MIN, height: 42, paddingLeft: 6, paddingTop: 6 },
  xLabel: { fontSize: 10, fontWeight: '800', color: Colors.subtext },
  xLine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 1, backgroundColor: Colors.border },

  timelineRow: { height: ROW_H, position: 'relative', justifyContent: 'center' },
  baseline: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: Colors.border, top: ROW_H / 2 },

  block: {
    position: 'absolute',
    height: 18,
    borderRadius: 10,
    top: (ROW_H - 18) / 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  emptyLeft: { height: ROW_H, justifyContent: 'center', paddingHorizontal: 10 },
  emptyText: { fontWeight: '900', color: Colors.subtext },
  emptyTimeline: { height: ROW_H, justifyContent: 'center', paddingHorizontal: 12 },
  emptyTimelineText: { fontSize: 12, fontWeight: '800', color: Colors.subtext }
});
