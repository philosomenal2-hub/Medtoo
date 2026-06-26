import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { todayISO } from './src/dates';
import { cancelReminder, scheduleReminder } from './src/notifications';
import AddScreen from './src/screens/AddScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import TodayScreen from './src/screens/TodayScreen';
import { loadLogs, loadMeds, saveLogs, saveMeds } from './src/storage';
import { colors } from './src/theme';
import { doseKey, LogMap, Medicine } from './src/types';

type Nav = { name: 'today' } | { name: 'add' } | { name: 'history'; medId: string };

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [meds, setMeds] = useState<Medicine[]>([]);
  const [logs, setLogs] = useState<LogMap>({});
  const [nav, setNav] = useState<Nav>({ name: 'today' });

  // Load persisted data once on startup.
  useEffect(() => {
    (async () => {
      const [m, l] = await Promise.all([loadMeds(), loadLogs()]);
      setMeds(m);
      setLogs(l);
      setReady(true);
    })();
  }, []);

  const persistMeds = (next: Medicine[]) => {
    setMeds(next);
    saveMeds(next);
  };
  const persistLogs = (next: LogMap) => {
    setLogs(next);
    saveLogs(next);
  };

  const toggleDose = (medId: string, dateISO: string) => {
    const key = doseKey(medId, dateISO);
    const next = { ...logs };
    if (next[key]) delete next[key];
    else next[key] = true;
    persistLogs(next);
  };

  const addMed = async (name: string, reminderTime: string | null) => {
    setNav({ name: 'today' });
    let notificationId: string | null = null;
    if (reminderTime) {
      notificationId = await scheduleReminder(name, reminderTime);
    }
    const med: Medicine = {
      id: newId(),
      name,
      startDate: todayISO(),
      reminderTime,
      notificationId,
    };
    persistMeds([...meds, med]);
  };

  const deleteMed = async (medId: string) => {
    const med = meds.find((m) => m.id === medId);
    if (med) await cancelReminder(med.notificationId);

    persistMeds(meds.filter((m) => m.id !== medId));

    // Drop every logged dose belonging to this medicine.
    const prefix = `${medId}_`;
    const nextLogs: LogMap = {};
    for (const key of Object.keys(logs)) {
      if (!key.startsWith(prefix)) nextLogs[key] = true;
    }
    persistLogs(nextLogs);

    if (nav.name === 'history' && nav.medId === medId) setNav({ name: 'today' });
  };

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
        <StatusBar style="dark" />
      </View>
    );
  }

  const activeMed = nav.name === 'history' ? meds.find((m) => m.id === nav.medId) : undefined;

  return (
    <>
      <StatusBar style="dark" />
      {nav.name === 'add' ? (
        <AddScreen onCancel={() => setNav({ name: 'today' })} onSave={addMed} />
      ) : nav.name === 'history' && activeMed ? (
        <HistoryScreen
          med={activeMed}
          logs={logs}
          onToggle={toggleDose}
          onBack={() => setNav({ name: 'today' })}
        />
      ) : (
        <TodayScreen
          meds={meds}
          logs={logs}
          onToggle={toggleDose}
          onDelete={deleteMed}
          onAdd={() => setNav({ name: 'add' })}
          onOpen={(medId) => setNav({ name: 'history', medId })}
        />
      )}
    </>
  );
}
