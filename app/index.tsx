import { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { readStore, writeStore, findReductionFor, computePrix } from '../lib/storage';

export default function FormScreen() {
  const [store, setStore] = useState(readStore());
  const formations = useMemo(() => store.formations.filter((f) => f.actif), [store]);

  const [formationId, setFormationId] = useState(formations[0]?.id ?? '');
  const [code, setCode] = useState('');
  const [nom, setNom] = useState('');
  const [tel, setTel] = useState('');
  const [mode, setMode] = useState<'Orange Money' | 'Espèces (Bureau)'>('Orange Money');

  useEffect(() => {
    setStore(readStore());
  }, []);

  const formation = formations.find((f) => f.id === formationId);
  const reduc = code ? findReductionFor(store, code.trim().toUpperCase(), formationId) : null;
  const { reduction, prixAPayer } = computePrix(formation?.prix ?? 0, reduc ?? undefined);

  function submit() {
    if (!formation) return Alert.alert('Erreur', 'Choisissez une formation.');
    if (!nom.trim() || !tel.trim()) return Alert.alert('Champs requis', 'Nom et Téléphone.');
    const s = readStore();
    const inscription = {
      id: `I${Date.now()}`,
      formationId,
      nom: nom.trim(),
      telephone: tel.trim(),
      codePromo: code.trim() || null,
      prixInitial: formation.prix,
      reduction,
      prixAPayer,
      modePaiement: mode,
      statut: 'en_attente' as const,
      createdAt: Date.now(),
    };
    s.inscriptions.push(inscription);
    writeStore(s);
    Alert.alert('Inscription envoyée ✅', `Montant à payer: ${prixAPayer} FCFA`);
    setNom('');
    setTel('');
    setCode('');
  }

  const badge = code.length
    ? reduc
      ? <Text style={{ color: '#1a7f37' }}>Code valide</Text>
      : <Text style={{ color: '#b00020' }}>Code non valide</Text>
    : null;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 14, maxWidth: 700, alignSelf: 'center' }}>
      <View style={{ padding: 12, backgroundColor: '#1c395c', borderRadius: 12 }}>
        <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600' }}>Formulaire d’inscription</Text>
        <Text style={{ color: '#d9e6ff', marginTop: 6, fontSize: 12 }}>
          Saisissez vos infos. Le montant se calcule automatiquement.
        </Text>
      </View>

      <View style={{ backgroundColor: '#fff', padding: 12, borderRadius: 12, gap: 8, elevation: 1 }}>
        <Text style={{ fontWeight: '600' }}>Formation *</Text>
        <Picker selectedValue={formationId} onValueChange={setFormationId}>
          {formations.map((f) => (
            <Picker.Item key={f.id} label={`${f.titre} — ${f.prix} FCFA`} value={f.id} />
          ))}
        </Picker>

        <Text style={{ fontWeight: '600', marginTop: 8 }}>Code promo (optionnel)</Text>
        <TextInput
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          placeholder="Ex: IMA-A1"
          autoCapitalize="characters"
          style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 10 }}
        />
        {badge}

        <Text style={{ fontWeight: '600', marginTop: 8 }}>Nom & Prénom *</Text>
        <TextInput
          value={nom}
          onChangeText={setNom}
          placeholder="Votre nom"
          style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 10 }}
        />

        <Text style={{ fontWeight: '600', marginTop: 8 }}>Téléphone *</Text>
        <TextInput
          value={tel}
          onChangeText={setTel}
          placeholder="70 00 00 00"
          keyboardType="phone-pad"
          style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 10 }}
        />

        <Text style={{ fontWeight: '600', marginTop: 8 }}>Mode de paiement</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {['Orange Money', 'Espèces (Bureau)'].map((opt) => (
            <Pressable
              key={opt}
              onPress={() => setMode(opt as any)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: mode === opt ? '#1c395c' : '#ccc',
                backgroundColor: mode === opt ? '#e9f0ff' : '#fff',
              }}
            >
              <Text>{opt}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ backgroundColor: '#fff', padding: 12, borderRadius: 12, gap: 6 }}>
        <Text style={{ fontWeight: '700' }}>Récapitulatif</Text>
        <Text>Prix initial : {formation?.prix ?? 0} FCFA</Text>
        <Text>Réduction : {reduction} FCFA</Text>
        <Text style={{ fontSize: 18, fontWeight: '800' }}>À payer : {prixAPayer} FCFA</Text>
      </View>

      <Pressable onPress={submit} style={{ backgroundColor: '#1c395c', padding: 14, borderRadius: 12, alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700' }}>S’inscrire</Text>
      </Pressable>

      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <Link href="/admin" style={{ color: '#1c395c', textDecorationLine: 'underline' }}>
          Accès administrateur
        </Link>
      </View>
    </ScrollView>
  );
}
