import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import dayjs from 'dayjs';
import { Colors } from '../theme/colors';

export default function MonthStrip({ monthKey, onPrev, onNext }) {
  const label = dayjs(monthKey + '-01').format('MMMM YYYY');
  return (
    <View style={styles.row}>
      <Pressable onPress={onPrev} style={styles.btn}><Text style={styles.btnText}>‹</Text></Pressable>
      <Text style={styles.label}>{label}</Text>
      <Pressable onPress={onNext} style={styles.btn}><Text style={styles.btnText}>›</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  btn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primarySoft, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  btnText: { fontSize: 22, fontWeight: '900', color: Colors.primary },
  label: { fontSize: 16, fontWeight: '900', color: Colors.text }
});
