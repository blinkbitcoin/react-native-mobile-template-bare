import { Platform, Settings } from 'react-native';

const BASE_PORT = '8082';

/**
 * The mock API's address. An iOS E2E launch passes its port as a launch
 * argument (shared-workflows' app-launch.sh), which React Native's Settings
 * reads; an empty or missing one, and Android, use the base port, which the
 * emulator reaches through `adb reverse`.
 */
export function apiUrl(): string {
  const port = Platform.OS === 'ios' ? Settings.get('WORKFLOWS_MOCK_API_PORT') : undefined;
  return `http://localhost:${port || BASE_PORT}`;
}
