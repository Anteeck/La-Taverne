import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { Profile } from '../types';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  profileLoading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  patchProfile: (patch: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  loading: true,
  profileLoading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
  patchProfile: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        supabase.auth.signOut({ scope: 'local' });
        setSession(null);
        setProfile(null);
        setProfileLoading(false);
        setLoading(false);
        return;
      }
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setProfileLoading(false);
      setLoading(false);
    }).catch(() => {
      supabase.auth.signOut({ scope: 'local' });
      setSession(null);
      setProfile(null);
      setProfileLoading(false);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session && (event === 'TOKEN_REFRESHED' || event === 'SIGNED_OUT')) {
        setSession(null);
        setProfile(null);
        setProfileLoading(false);
        return;
      }
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else { setProfile(null); setProfileLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    setProfileLoading(true);
    const today = new Date().toISOString().split('T')[0];
    const [{ data }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('user_login_days').upsert(
        { user_id: userId, login_date: today },
        { onConflict: 'user_id,login_date', ignoreDuplicates: true }
      ),
    ]);
    if (data && !data.country) {
      const storedCountry = await AsyncStorage.getItem('app_country');
      if (storedCountry) {
        await supabase.from('profiles').update({ country: storedCountry }).eq('id', userId);
        data.country = storedCountry;
      }
    }
    setProfile(data);
    setProfileLoading(false);
  }

  const refreshProfile = async () => {
    if (session) await fetchProfile(session.user.id);
  };

  const patchProfile = (patch: Partial<Profile>) => {
    setProfile((prev) => prev ? { ...prev, ...patch } : prev);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider
      value={{ session, user: session?.user ?? null, profile, loading, profileLoading, signOut, refreshProfile, patchProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
