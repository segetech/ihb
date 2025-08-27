import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';

export type TReduction = { formationId: string; type: 'taux' | 'montant'; valeur: number };
export type Store = {
  settings: { adminUser: string; adminPassHash: string };
  formations: { id: string; titre: string; prix: number; actif: boolean }[];
  ambassadeurs: { id: string; nom: string; code: string; reductions: TReduction[] }[];
  inscriptions: {
    id: string;
    formationId: string;
    nom: string;
    telephone: string;
    codePromo?: string | null;
    prixInitial: number;
    reduction: number;
    prixAPayer: number;
    modePaiement: 'Orange Money' | 'Espèces (Bureau)';
    statut: 'en_attente' | 'payé' | 'annulé';
    createdAt: number;
  }[];
};

const KEY = 'ihb-app-store';

let driver: {
  getItem: (k: string) => string | null;
  setItem: (k: string, v: string) => void;
  removeItem: (k: string) => void;
};
if (Platform.OS === 'web') {
  driver = {
    getItem: (k) => window.localStorage.getItem(k),
    setItem: (k, v) => window.localStorage.setItem(k, v),
    removeItem: (k) => window.localStorage.removeItem(k),
  };
} else {
  // Lazy require to avoid web bundling issues
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { MMKV } = require('react-native-mmkv');
  const mmkv = new MMKV();
  driver = {
    getItem: (k) => mmkv.getString(k) ?? null,
    setItem: (k, v) => mmkv.set(k, v),
    removeItem: (k) => mmkv.delete(k),
  };
}

export function readStore(): Store {
  const raw = driver.getItem(KEY);
  if (!raw) {
    const empty: Store = {
      settings: { adminUser: 'admin@impacthub', adminPassHash: '' },
      formations: [],
      ambassadeurs: [],
      inscriptions: [],
    };
    writeStore(empty);
    return empty;
  }
  return JSON.parse(raw);
}

export function writeStore(store: Store) {
  driver.setItem(KEY, JSON.stringify(store));
}

export function upsert<T extends Record<string, any>>(list: T[], item: T, idField: keyof T = 'id' as keyof T) {
  const i = list.findIndex((x) => x[idField] === item[idField]);
  if (i >= 0) list[i] = item;
  else list.push(item);
}

export function findReductionFor(store: Store, code: string, formationId: string) {
  if (!code) return null;
  const amb = store.ambassadeurs.find((a) => a.code.toUpperCase() === code.toUpperCase());
  if (!amb) return null;
  return amb.reductions.find((r) => r.formationId === formationId) ?? null;
}

export function computePrix(
  prix: number,
  reduction?: { type: 'taux' | 'montant'; valeur: number } | null,
) {
  if (!reduction) return { reduction: 0, prixAPayer: prix };
  const value = reduction.type === 'taux' ? Math.round(prix * (reduction.valeur / 100)) : reduction.valeur;
  return { reduction: value, prixAPayer: Math.max(0, prix - value) };
}

export async function hashSHA256(text: string) {
  return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);
}

export function exportStore(): string {
  return JSON.stringify(readStore(), null, 2);
}

export function importStore(json: string) {
  writeStore(JSON.parse(json));
}
