import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/**
 * A circular checkbox that springs in/out as `taken` changes.
 */
export default function Check({ taken, size = 30 }: { taken: boolean; size?: number }) {
  const scale = useRef(new Animated.Value(taken ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: taken ? 1 : 0,
      useNativeDriver: true,
      friction: 5,
      tension: 140,
    }).start();
  }, [taken, scale]);

  return (
    <View
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2 },
        taken && styles.ringOn,
      ]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Text style={[styles.tick, { fontSize: size * 0.6 }]}>✓</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringOn: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  tick: {
    color: colors.white,
    fontWeight: '900',
    lineHeight: undefined,
  },
});
