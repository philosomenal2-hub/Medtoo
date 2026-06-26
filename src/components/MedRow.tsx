import { useRef } from 'react';
import {
  Alert,
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '../theme';
import Check from './Check';

const REVEAL = 88; // width of the delete area exposed on swipe
const TRIGGER = 56; // swipe distance past which release confirms delete

type Props = {
  name: string;
  detail: string;
  taken: boolean;
  onToggle: () => void;
  onOpen: () => void;
  onDelete: () => void;
};

/**
 * A medicine row: tap toggles today's dose, swipe-left reveals delete.
 * Swiping is implemented with the built-in PanResponder so we don't pull in
 * a gesture library. Vertical drags are ignored so the list still scrolls.
 */
export default function MedRow({ name, detail, taken, onToggle, onOpen, onDelete }: Props) {
  const tx = useRef(new Animated.Value(0)).current;
  const open = useRef(false);

  const settle = (toValue: number) => {
    open.current = toValue !== 0;
    Animated.spring(tx, { toValue, useNativeDriver: true, bounciness: 0 }).start();
  };

  const confirmDelete = () => {
    Alert.alert('Delete medicine', `Remove "${name}" and its history?`, [
      { text: 'Cancel', style: 'cancel', onPress: () => settle(0) },
      { text: 'Delete', style: 'destructive', onPress: onDelete },
    ]);
  };

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_e, g) =>
        Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_e, g) => {
        const base = open.current ? -REVEAL : 0;
        const next = Math.min(0, Math.max(-REVEAL - 24, base + g.dx));
        tx.setValue(next);
      },
      onPanResponderRelease: (_e, g) => {
        const base = open.current ? -REVEAL : 0;
        const final = base + g.dx;
        if (final < -TRIGGER) {
          settle(-REVEAL);
          confirmDelete();
        } else {
          settle(0);
        }
      },
      onPanResponderTerminate: () => settle(open.current ? -REVEAL : 0),
    })
  ).current;

  return (
    <View style={styles.wrap}>
      <Pressable style={styles.deleteBg} onPress={confirmDelete}>
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
      <Animated.View style={[styles.card, { transform: [{ translateX: tx }] }]} {...pan.panHandlers}>
        <Pressable style={styles.tap} onPress={onToggle} onLongPress={onOpen}>
          <Check taken={taken} />
          <View style={styles.body}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.detail}>{detail}</Text>
          </View>
          <Pressable hitSlop={10} onPress={onOpen}>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
  },
  deleteBg: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.danger,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 24,
  },
  deleteText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
  },
  tap: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
  },
  body: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600', color: colors.text },
  detail: { fontSize: 13, color: colors.subtle, marginTop: 2 },
  chevron: { fontSize: 26, color: colors.border, fontWeight: '500' },
});
