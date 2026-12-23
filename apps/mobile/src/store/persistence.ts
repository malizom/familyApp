import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PersistenceAdapter } from "@familyapp/kinship-store";

const KEY = "familyapp.kinship.v1";

/**
 * On-device persistence for the kinship graph. A JSON snapshot in AsyncStorage
 * is enough for family-scale trees and keeps this slice backend-free; SQLite +
 * sync is the later upgrade (ADR-0001 / ADR-0004 follow-ups).
 */
export const asyncStorageAdapter: PersistenceAdapter = {
  load: () => AsyncStorage.getItem(KEY),
  save: (json: string) => AsyncStorage.setItem(KEY, json),
};
