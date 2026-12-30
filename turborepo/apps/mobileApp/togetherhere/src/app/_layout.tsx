import { supabase } from '@/lib/supabase';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
  
        if (!session) {
          const { error, data } = await supabase.auth.signInAnonymously();
          console.log(data.user?.id)
          if (error) throw new Error('Anonymous sign-in failed', { cause: error });
        }
      } catch (e) {
      } finally {
        setAuthReady(true);
      }
    };

    initAuth();
  }, []);

  // Native splash screen stays visible while this is null
  if (!authReady) return null;

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Home' }} />
      <Stack.Screen name="AccountScreen" options={{ title: 'Account' }} />
    </Stack>
  );
}
