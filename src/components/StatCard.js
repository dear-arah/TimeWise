import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

export default function StatCard({ label, value, suffix }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>
        {value}{suffix ? <Text style={styles.suffix}> {suffix}</Text> : null}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: { fontSize: 12, color: Colors.subtext, fontWeight: '700' },
  value: { marginTop: 8, fontSize: 18, color: Colors.text, fontWeight: '900' },
  suffix: { fontSize: 12, color: Colors.subtext, fontWeight: '700' }
});
