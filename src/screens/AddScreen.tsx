import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../theme';

type Props = {
  onCancel: () => void;
  onSave: (name: string, reminderTime: string | null) => void;
};

/** Validate / normalise an "HH:MM" 24h string. Returns null if invalid. */
function normalizeTime(raw: string): string | null {
  const m = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

export default function AddScreen({ onCancel, onSave }: Props) {
  const [name, setName] = useState('');
  const [remind, setRemind] = useState(false);
  const [time, setTime] = useState('08:00');

  const trimmed = name.trim();
  const timeOk = !remind || normalizeTime(time) !== null;
  const canSave = trimmed.length > 0 && timeOk;

  const save = () => {
    if (!canSave) return;
    onSave(trimmed, remind ? normalizeTime(time) : null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Pressable onPress={onCancel} hitSlop={8}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.title}>New medicine</Text>
          <Pressable onPress={save} hitSlop={8} disabled={!canSave}>
            <Text style={[styles.save, !canSave && styles.saveOff]}>Save</Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Vitamin D"
            placeholderTextColor={colors.subtle}
            value={name}
            onChangeText={setName}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={save}
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Daily reminder</Text>
              <Text style={styles.hint}>Get a notification every day</Text>
            </View>
            <Switch
              value={remind}
              onValueChange={setRemind}
              trackColor={{ true: colors.accent }}
            />
          </View>

          {remind && (
            <View>
              <Text style={styles.label}>Time (24h)</Text>
              <TextInput
                style={[styles.input, !timeOk && styles.inputBad]}
                placeholder="08:00"
                placeholderTextColor={colors.subtle}
                value={time}
                onChangeText={setTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
              {!timeOk && <Text style={styles.error}>Use HH:MM, e.g. 21:30</Text>}
            </View>
          )}

          <Text style={styles.note}>Starts today. You can backfill past days from its history.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  cancel: { fontSize: 16, color: colors.subtle },
  save: { fontSize: 16, fontWeight: '700', color: colors.accent },
  saveOff: { color: colors.border },
  form: { paddingHorizontal: 20, gap: 18 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 8 },
  hint: { fontSize: 13, color: colors.subtle },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputBad: { borderColor: colors.danger },
  row: { flexDirection: 'row', alignItems: 'center' },
  error: { color: colors.danger, fontSize: 13, marginTop: 6 },
  note: { fontSize: 13, color: colors.subtle, marginTop: 4 },
});
