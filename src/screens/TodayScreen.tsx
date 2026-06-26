import * as Haptics from 'expo-haptics';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import MedRow from '../components/MedRow';
import { todayISO } from '../dates';
import { adherence, isTaken, streak } from '../stats';
import { colors } from '../theme';
import { LogMap, Medicine } from '../types';

type Props = {
  meds: Medicine[];
  logs: LogMap;
  onToggle: (medId: string, dateISO: string) => void;
  onDelete: (medId: string) => void;
  onAdd: () => void;
  onOpen: (medId: string) => void;
};

export default function TodayScreen({ meds, logs, onToggle, onDelete, onAdd, onOpen }: Props) {
  const today = todayISO();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Today</Text>
          <Text style={styles.sub}>{meds.length ? `${meds.length} medicine${meds.length > 1 ? 's' : ''}` : 'No medicines yet'}</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={onAdd} hitSlop={8}>
          <Text style={styles.addPlus}>＋</Text>
        </Pressable>
      </View>

      {meds.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nothing to track</Text>
          <Text style={styles.emptyText}>Tap ＋ to add your first medicine.</Text>
        </View>
      ) : (
        <FlatList
          data={meds}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingVertical: 8, paddingBottom: 32 }}
          renderItem={({ item }) => {
            const taken = isTaken(logs, item.id, today);
            const s = streak(item, logs);
            const a = adherence(item, logs);
            return (
              <MedRow
                name={item.name}
                detail={`🔥 ${s}-day streak · ${a}% adherence`}
                taken={taken}
                onToggle={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onToggle(item.id, today);
                }}
                onOpen={() => onOpen(item.id)}
                onDelete={() => onDelete(item.id)}
              />
            );
          }}
        />
      )}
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
    paddingTop: 8,
    paddingBottom: 4,
  },
  title: { fontSize: 32, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.subtle, marginTop: 2 },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPlus: { color: colors.white, fontSize: 24, fontWeight: '700', lineHeight: 28 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
  emptyText: { fontSize: 14, color: colors.subtle, marginTop: 6, textAlign: 'center' },
});
