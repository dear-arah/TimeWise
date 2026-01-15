import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors } from '../../theme/colors';
import { setSetting } from '../../db/settings';

export default function WelcomeScreen({ navigation, route }) {
  const [name, setName] = useState('');
  const onDone = route.params?.onDone;

  async function next() {
    const trimmed = name.trim();
    if (!trimmed) return;
    await setSetting('username', trimmed);
    navigation.replace('Info', { onDone });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: Colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <Text style={styles.title}>TimeWise</Text>
        <Text style={styles.subtitle}>Offline task + focus timer, in a soft pastel UI.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter a name"
            placeholderTextColor={Colors.subtext}
            style={styles.input}
            autoCapitalize="words"
          />
          <Pressable onPress={next} style={[styles.btn, { opacity: name.trim() ? 1 : 0.5 }]}>
            <Text style={styles.btnText}>Continue</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>No internet required • Data stays on device</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 40, fontWeight: '900', color: Colors.text, textAlign: 'center' },
  subtitle: { marginTop: 8, fontSize: 14, color: Colors.subtext, textAlign: 'center', fontWeight: '700' },
  card: { marginTop: 26, backgroundColor: Colors.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border },
  label: { fontSize: 12, color: Colors.subtext, fontWeight: '800' },
  input: { marginTop: 10, backgroundColor: Colors.bg, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: Colors.border, color: Colors.text, fontWeight: '800' },
  btn: { marginTop: 14, backgroundColor: Colors.primary, borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '900' },
  footer: { marginTop: 18, textAlign: 'center', color: Colors.subtext, fontWeight: '700' }
});
