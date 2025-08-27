import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { readStore, hashSHA256 } from '../../lib/storage';

export default function AdminLogin() {
  const r = useRouter();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  async function login() {
    const s = readStore();
    const okUser = email.trim().toLowerCase() === s.settings.adminUser.toLowerCase();
    const hash = await hashSHA256(pass);
    const okPass = hash === s.settings.adminPassHash;
    if (okUser && okPass) r.replace('/admin/dashboard');
    else Alert.alert('Accès refusé', 'Identifiants invalides.');
  }

  return (
    <View style={{ padding: 16, gap: 10, maxWidth: 500, alignSelf: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '700' }}>Admin — Connexion</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 10 }}
      />
      <TextInput
        placeholder="Mot de passe"
        value={pass}
        onChangeText={setPass}
        secureTextEntry
        style={{ borderWidth: 1, borderColor: '#ddd', padding: 10, borderRadius: 10 }}
      />
      <Pressable onPress={login} style={{ backgroundColor: '#1c395c', padding: 12, borderRadius: 10, alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Se connecter</Text>
      </Pressable>
      <Text style={{ color: '#666', fontSize: 12 }}>
        Démo: <Text style={{ fontWeight: '700' }}>admin@impacthub</Text> / <Text style={{ fontWeight: '700' }}>admin123</Text>
      </Text>
    </View>
  );
}
