import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Colors } from '../../theme/colors';

const slides = [
  {
    title: 'Plan + Focus',
    body: 'Create tasks, set deadlines, and start a focus timer to finish what matters.'
  },
  {
    title: 'Earn Points',
    body: 'Completing focused tasks gives coins. Collect enough points to grow the avatar.'
  },
  {
    title: 'Track Progress',
    body: 'Review monthly stats and a daily timeline of completed focus sessions.'
  },
];

export default function InfoScreen({ route }) {
  const [idx, setIdx] = useState(0);
  const onDone = route.params?.onDone;

  function next() {
    if (idx < slides.length - 1) setIdx(idx + 1);
    else onDone?.();
  }

  const s = slides[idx];

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{s.title}</Text>
        <Text style={styles.body}>{s.body}</Text>

        <View style={styles.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[styles.dot, { opacity: i === idx ? 1 : 0.3 }]} />
          ))}
        </View>

        <Pressable onPress={next} style={styles.btn}>
          <Text style={styles.btnText}>{idx < slides.length - 1 ? 'Next' : 'Start'}</Text>
        </Pressable>
      </View>

      <Text style={styles.note}>Everything works offline.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: Colors.card, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: Colors.border },
  title: { fontSize: 22, fontWeight: '900', color: Colors.text },
  body: { marginTop: 10, fontSize: 14, lineHeight: 20, color: Colors.subtext, fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 8, marginTop: 18, marginBottom: 12 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  btn: { marginTop: 8, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '900' },
  note: { marginTop: 18, textAlign: 'center', color: Colors.subtext, fontWeight: '700' }
});
