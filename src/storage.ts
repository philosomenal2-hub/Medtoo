import AsyncStorage from '@react-native-async-storage/async-storage';
import { LogMap, Medicine } from './types';

const MEDS_KEY = 'medtoo:meds';
const LOGS_KEY = 'medtoo:logs';

export async function loadMeds(): Promise<Medicine[]> {
  try {
    const raw = await AsyncStorage.getItem(MEDS_KEY);
    return raw ? (JSON.parse(raw) as Medicine[]) : [];
  } catch {
    return [];
  }
}

export async function saveMeds(meds: Medicine[]): Promise<void> {
  await AsyncStorage.setItem(MEDS_KEY, JSON.stringify(meds));
}

export async function loadLogs(): Promise<LogMap> {
  try {
    const raw = await AsyncStorage.getItem(LOGS_KEY);
    return raw ? (JSON.parse(raw) as LogMap) : {};
  } catch {
    return {};
  }
}

export async function saveLogs(logs: LogMap): Promise<void> {
  await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}
