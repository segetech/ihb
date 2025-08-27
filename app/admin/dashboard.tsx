import { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { readStore, writeStore, exportStore, importStore } from '../../lib/storage';

export default function Dashboard() {
  const [s, setS] = useState(readStore());
  useEffect(() => {
    setS(readStore());
  }, []);
  const refresh = () => setS(readStore());

  function mark(id: string, statut: 'payé' | 'annulé') {
    const store = readStore();
    const i = store.inscriptions.findIndex((x) => x.id === id);
    if (i >= 0) store.inscriptions[i].statut = statut;
    writeStore(store);
    refresh();
  }

  async function copyExport() {
    const json = exportStore();
    await Clipboard.setStringAsync(json);
    Alert.alert('Export copié', 'JSON copié dans le presse-papiers.');
  }
  function doImport() {
    // Alert.prompt is iOS only; guard optional chaining
    Alert.prompt?.(
      'Importer JSON',
      'Collez le JSON exporté',
      (text) => {
        try {
          importStore(text || '');
          refresh();
        } catch {
          Alert.alert('Import invalide');
        }
      },
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 20, fontWeight: '800' }}>Inscriptions ({s.inscriptions.length})</Text>
      {s.inscriptions
        .slice()
        .reverse()
        .map((x) => (
          <View key={x.id} style={{ borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 10 }}>
            <Text style={{ fontWeight: '700' }}>
              {x.nom} • {x.telephone}
            </Text>
            <Text>
              {s.formations.find((f) => f.id === x.formationId)?.titre} — Code: {x.codePromo || '—'}
            </Text>
            <Text>
              À payer: {x.prixAPayer} FCFA — Paiement: {x.modePaiement}
            </Text>
            <Text>
              Statut: <Text style={{ fontWeight: '700' }}>{x.statut}</Text>
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Pressable
                onPress={() => mark(x.id, 'payé')}
                style={{ padding: 8, borderRadius: 8, backgroundColor: '#e8f7ee', borderWidth: 1, borderColor: '#a2e0bf' }}
              >
                <Text>Marquer payé</Text>
              </Pressable>
              <Pressable
                onPress={() => mark(x.id, 'annulé')}
                style={{ padding: 8, borderRadius: 8, backgroundColor: '#fdecec', borderWidth: 1, borderColor: '#f5b1b1' }}
              >
                <Text>Annuler</Text>
              </Pressable>
            </View>
          </View>
        ))}

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={copyExport} style={{ padding: 10, borderRadius: 10, borderWidth: 1 }}>
          <Text>Exporter (copier)</Text>
        </Pressable>
        <Pressable onPress={doImport} style={{ padding: 10, borderRadius: 10, borderWidth: 1 }}>
          <Text>Importer (coller)</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
