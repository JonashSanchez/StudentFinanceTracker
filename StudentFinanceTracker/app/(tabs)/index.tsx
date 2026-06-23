import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

export default function IndexRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard
    router.replace('/(tabs)/dashboard');
  }, [router]);

  return <View style={{ flex: 1 }} />;
}
