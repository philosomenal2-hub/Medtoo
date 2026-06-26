import * as Haptics from 'expo-haptics';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import Check from '../components/Check';
import { formatDay, listDays, todayISO } from '../dates';
import { adherence, isTaken, streak } from '../stats';
import { colors } from '../theme';
import { LogMap, Medicine } from '../types';

const ROW_HEIGHT = 60;

type Props = {
  med: Medicine;
  logs: LogMap;
  onToggle: (medId: string, dateISO: string) => void;
  onBack: () => void;
};

export default function HistoryScreen({ med, logs, onToggle, onBack }: Props) {
  const today = todayISO();
  const days = listDays(med.startDate, today);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8}>
          <Text style={styles.back}>‹ Today</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{med.name}</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.stats}>
        <Stat label="Streak" value={`${streak(med, logs)}d`} />
        <Stat label="Adherence" value={`${adherence(med, logs)}%`} />
        <Stat label="Days" value={`${days.length}`} />
      </View>

      <FlatList
        data={days}
        keyExtractor={(d) => d}
        initialScrollIndex={Math.max(0, days.length - 1)}
        getItemLayout={(_d, index) => ({
          length: ROW_HEIGHT,
          offset: ROW_HEIGHT * index,
          index,
        })}
        contentContainerStyle={{ paddingBottom: 24 }}
        renderItem={({ item }) => {
          const taken = isTaken(logs, med.id, item);
          const isToday = item === today;
          return (
            <Pressable
              style={styles.day}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onToggle(med.id, item);
              }}
            >
              <View>
                <Text style={[styles.dayLabel, isToday && styles.todayLabel]}>
                  {formatDay(item)}
                  {isToday ? '  · Today' : ''}
                </Text>
              </View>
              <Check taken={taken} size={26} />
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  back: { fontSize: 16, color: colors.accent, width: 60 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, flex: 1, textAlign: 'center' },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    marginHorizontal: 16,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 8,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.accent },
  statLabel: { fontSize: 12, color: colors.subtle, marginTop: 2 },
  day: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dayLabel: { fontSize: 16, color: colors.text },
  todayLabel: { fontWeight: '700' },
});
