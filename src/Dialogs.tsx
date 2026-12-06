import { ReactNode, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from './theme';

type Action = { label: string; onPress: () => void; kind?: 'primary' | 'danger' | 'plain' };

function Dialog({ visible, title, children, actions, onDismiss }: {
  visible: boolean;
  title: string;
  children: ReactNode;
  actions: Action[];
  onDismiss: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="Close" />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {children}
          <View style={styles.actions}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.button,
                  a.kind === 'primary' && { backgroundColor: colors.blue },
                  a.kind === 'danger' && { backgroundColor: colors.rose },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text style={[styles.buttonText, a.kind && a.kind !== 'plain' && { color: colors.cream }]}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ResetDialog({ visible, count, onCancel, onConfirm }: {
  visible: boolean;
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      visible={visible}
      title="Reset counter?"
      onDismiss={onCancel}
      actions={[
        { label: 'Cancel', onPress: onCancel },
        { label: 'Reset', onPress: onConfirm, kind: 'danger' },
      ]}
    >
      <Text style={styles.body}>
        This sets your count of {count} back to 0. It can’t be undone.
      </Text>
    </Dialog>
  );
}

export function TargetDialog({ visible, target, onCancel, onSave }: {
  visible: boolean;
  target: number | null;
  onCancel: () => void;
  onSave: (target: number | null) => void;
}) {
  // Mounted fresh each time it opens, so this picks up the current total.
  const [text, setText] = useState(target ? String(target) : '');

  const value = parseInt(text, 10);
  const save = () => onSave(Number.isFinite(value) && value > 0 ? value : null);

  return (
    <Dialog
      visible={visible}
      title="Total stitches"
      onDismiss={onCancel}
      actions={[
        ...(target ? [{ label: 'Clear', onPress: () => onSave(null) }] : []),
        { label: 'Cancel', onPress: onCancel },
        { label: 'Save', onPress: save, kind: 'primary' as const },
      ]}
    >
      <Text style={styles.body}>How many stitches are you counting to?</Text>
      <TextInput
        value={text}
        onChangeText={(t) => setText(t.replace(/[^0-9]/g, '').slice(0, 6))}
        keyboardType="number-pad"
        placeholder="e.g. 120"
        placeholderTextColor={colors.mist}
        autoFocus
        onSubmitEditing={save}
        style={styles.input}
        accessibilityLabel="Total stitches"
      />
    </Dialog>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 28,
    backgroundColor: 'rgba(94, 82, 86, 0.45)',
  },
  card: {
    backgroundColor: colors.cream,
    borderRadius: 24,
    padding: 24,
    gap: 16,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.plum },
  body: { fontSize: 16, lineHeight: 22, color: colors.bark },
  input: {
    fontSize: 32,
    fontWeight: '600',
    color: colors.plum,
    backgroundColor: colors.oat,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontVariant: ['tabular-nums'],
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: colors.oat,
  },
  buttonText: { fontSize: 16, fontWeight: '600', color: colors.plum },
});
