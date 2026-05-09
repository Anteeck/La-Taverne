import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useAuth } from '@/store/AuthContext';
import { radius, spacing, typography } from '@/theme/typography';
import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const { signup } = useAuth();
  const [pseudo, setPseudo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!pseudo.trim() || !email.trim() || !password) {
      setError('Tous les champs sont requis.');
      return;
    }
    if (password.length < 6) {
      setError('Le mot de passe doit faire au moins 6 caractères.');
      return;
    }
    try {
      setLoading(true);
      await signup({ pseudo, email, password });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Inscription impossible.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#2A1F10', '#0A0604']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.container}
        >
          <View style={styles.header}>
            <Text style={styles.emoji}>🌟</Text>
            <Text style={[typography.display, styles.title]}>Rejoins la Taverne</Text>
            <Text style={[typography.body, styles.subtitle]}>
              Ton carnet de dégustation t'attend.
            </Text>
          </View>

          <View style={styles.form}>
            <Field label="Pseudo" value={pseudo} onChangeText={setPseudo} />
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Field
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            {error && <Text style={styles.error}>{error}</Text>}
            <PrimaryButton label="Créer mon compte" onPress={handleSubmit} loading={loading} />
            <Pressable onPress={() => navigation.navigate('Login')} style={styles.linkRow}>
              <Text style={[typography.caption, styles.linkMuted]}>Déjà inscrit ? </Text>
              <Text style={[typography.caption, styles.link]}>Connecte-toi</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences';
  secureTextEntry?: boolean;
}

function Field({ label, ...rest }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={[typography.label, styles.fieldLabel]}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor="#7A6B58" {...rest} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, justifyContent: 'center', gap: spacing.xl },
  header: { alignItems: 'center', gap: spacing.sm },
  emoji: { fontSize: 72 },
  title: { color: '#FDF6E3', textAlign: 'center' },
  subtitle: { color: '#C9B886', textAlign: 'center' },
  form: { gap: spacing.md },
  field: { gap: spacing.xs },
  fieldLabel: { color: '#C9B886' },
  input: {
    backgroundColor: '#1A1410',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: '#FDF6E3',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3A3024',
  },
  error: { color: '#EF4444', fontSize: 14 },
  linkRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.sm },
  linkMuted: { color: '#7A6B58' },
  link: { color: '#E8A317', fontWeight: '700' },
});
