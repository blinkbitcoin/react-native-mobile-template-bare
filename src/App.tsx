import { useEffect, useState } from 'react';
import { Button, Linking, StyleSheet, Text, View } from 'react-native';
import { apiUrl } from './apiUrl';
import { buildKind } from './buildKind';
import { type Screen, screenFor } from './deepLink';
import { useGreeting } from './useGreeting';

function Home({ onOpenDetails }: { onOpenDetails: () => void }) {
  const greeting = useGreeting(apiUrl());
  return (
    <View style={styles.screen} testID="home-screen">
      <Text style={styles.title}>RN Mobile Template Bare</Text>
      <Text testID="build-kind">{buildKind(__DEV__)}</Text>
      <Text testID="greeting">
        {greeting.status === 'ok'
          ? greeting.message
          : greeting.status === 'error'
            ? 'Mock API unavailable'
            : 'Loading…'}
      </Text>
      <Button testID="open-details" title="Open details" onPress={onOpenDetails} />
    </View>
  );
}

function Details({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.screen} testID="details-screen">
      <Text style={styles.title}>Details</Text>
      <Button testID="back-home" title="Back" onPress={onBack} />
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  useEffect(() => {
    const open = (url: string | null) => {
      const next = screenFor(url);
      if (next) setScreen(next);
    };
    // Android rejects when the launching intent cannot be read: start on home.
    Linking.getInitialURL()
      .then((url) => open(url ?? null))
      .catch(() => open(null));
    const subscription = Linking.addEventListener('url', ({ url }) => open(url));
    return () => subscription.remove();
  }, []);
  return screen === 'details' ? (
    <Details onBack={() => setScreen('home')} />
  ) : (
    <Home onOpenDetails={() => setScreen('details')} />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  title: { fontSize: 24, fontWeight: '600' },
});
