import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { supabase } from '../../lib/supabase';
import { RootStackParamList } from '../../navigation';
import { useLang } from '../../contexts/LanguageContext';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

function formatBirthDate(raw: string, _prev: string): string {
  const digits = raw.replace(/\D/g, '');
  let result = '';
  if (digits.length <= 2) result = digits;
  else if (digits.length <= 4) result = digits.slice(0, 2) + '/' + digits.slice(2);
  else result = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8);
  return result;
}

function isAtLeast18(dateStr: string): boolean | null {
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const [day, month, year] = parts.map(Number);
  if (!day || !month || !year || year < 1900 || year > new Date().getFullYear()) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const birth = new Date(year, month - 1, day);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 18;
}

export default function RegisterScreen({ navigation }: Props) {
  const { t } = useLang();
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!pseudo || !email || !password || !birthDate) {
      Alert.alert('Erreur', t('fillAllFields'));
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', t('passwordTooShort'));
      return;
    }
    const ageCheck = isAtLeast18(birthDate);
    if (ageCheck === null) {
      Alert.alert(t('invalidDate'), t('invalidDateMsg'));
      return;
    }
    if (!ageCheck) {
      Alert.alert(t('underAge'), t('underAgeMsg'));
      return;
    }
    setLoading(true);
    const [d, m, y] = birthDate.split('/');
    const isoDate = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
    const { error } = await supabase.auth.signUp({ email, password, options: { data: { pseudo, birth_date: isoDate } } });
    if (error) { setLoading(false); Alert.alert('Erreur', error.message); return; }
    setLoading(false);
    navigation.navigate('WelcomeEmail', { email });
  }

  return (
    <LinearGradient colors={['#1A0E05', '#0D0A05']} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
          <Text style={styles.logo}>🍺 {t('appName')}</Text>
          <Text style={styles.subtitle}>{t('registerTagline')}</Text>

          <TextInput
            style={styles.input}
            placeholder={t('pseudo')}
            placeholderTextColor="#7A6A4E"
            value={pseudo}
            onChangeText={setPseudo}
          />
          <TextInput
            style={styles.input}
            placeholder={t('email')}
            placeholderTextColor="#7A6A4E"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder={t('passwordHint')}
            placeholderTextColor="#7A6A4E"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder={`${t('birthDate')} (${t('birthDatePlaceholder')})`}
            placeholderTextColor="#7A6A4E"
            value={birthDate}
            onChangeText={(val) => setBirthDate(formatBirthDate(val, birthDate))}
            keyboardType="numeric"
            maxLength={10}
          />

          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#0D0A05" />
            ) : (
              <Text style={styles.buttonText}>{t('register')}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>{t('hasAccount')}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  inner: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 40 },
  logo: { fontSize: 36, color: '#C8A96E', fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#7A6A4E', textAlign: 'center', marginBottom: 48 },
  input: {
    backgroundColor: '#1E1408',
    borderRadius: 12,
    padding: 16,
    color: '#F5ECD7',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A2A10',
  },
  button: {
    backgroundColor: '#C8A96E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#8B6914',
  },
  buttonText: { color: '#0D0A05', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#C8A96E', textAlign: 'center', fontSize: 14 },
});
