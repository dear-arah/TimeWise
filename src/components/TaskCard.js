import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';

function priorityLabel(p) {
  if (p === 1) return { label: 'High', bg: Colors.accentSoft, fg: Colors.accent };
  if (p === 3) return { label: 'Low', bg: Colors.goodSoft, fg: Colors.good };
  return { label: 'Medium', bg: Colors.warnSoft, fg: Colors.warn };
}

export default function TaskCard({
  task,
  onPress,
  onFocus,
  actionLabel = 'Focus',
  actionDisabled = false,
}) {
  const pr = priorityLabel(task.priority);
  const due = task.dueAt ? dayjs(task.dueAt).format('MMM D, h:mm A') : 'No deadline';
  const color = task.color || Colors.primarySoft;

  const showAction = typeof onFocus === 'function';

  return (
    <Pressable onPress={onPress} style={[styles.card, { borderLeftColor: color }]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>{due} • {task.category}</Text>

        <View style={[styles.badge, { backgroundColor: pr.bg }]}>
          <Text style={[styles.badgeText, { color: pr.fg }]}>{pr.label} Priority</Text>
        </View>
      </View>

      {showAction && (
        <Pressable
          onPress={actionDisabled ? undefined : onFocus}
          style={[styles.focusBtn, actionDisabled && styles.focusBtnDisabled]}
        >
          <Text style={[styles.focusBtnText, actionDisabled && styles.focusBtnTextDisabled]}>
            {actionLabel}
          </Text>
        </Pressable>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 8,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  title: { fontSize: 15, fontWeight: '800', color: Colors.text },
  meta: { marginTop: 4, fontSize: 12, color: Colors.subtext },
  badge: { marginTop: 10, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '800' },
  focusBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border
  },
  focusBtnText: { color: 'white', fontWeight: '900', fontSize: 12 },
  focusBtnDisabled: {
    backgroundColor: Colors.bg,
    borderColor: Colors.border,
  },
  focusBtnTextDisabled: { color: Colors.subtext }
});
