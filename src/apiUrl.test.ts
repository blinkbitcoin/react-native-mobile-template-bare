import { Platform, Settings } from 'react-native';
import { apiUrl } from './apiUrl';

const onPlatform = (os: typeof Platform.OS) => {
  Object.defineProperty(Platform, 'OS', { configurable: true, get: () => os });
};

describe('apiUrl', () => {
  afterEach(() => jest.restoreAllMocks());

  it('uses the mock API port an iOS launch passes', () => {
    onPlatform('ios');
    jest.spyOn(Settings, 'get').mockReturnValue('9182');
    expect(apiUrl()).toBe('http://localhost:9182');
    expect(Settings.get).toHaveBeenCalledWith('WORKFLOWS_MOCK_API_PORT');
  });

  it('falls back to the base port when the launch passes an empty port', () => {
    onPlatform('ios');
    jest.spyOn(Settings, 'get').mockReturnValue('');
    expect(apiUrl()).toBe('http://localhost:8082');
  });

  it('falls back to the base port when the launch passes no port', () => {
    onPlatform('ios');
    jest.spyOn(Settings, 'get').mockReturnValue(undefined);
    expect(apiUrl()).toBe('http://localhost:8082');
  });

  it('uses the base port on Android without reading Settings', () => {
    onPlatform('android');
    const get = jest.spyOn(Settings, 'get');
    expect(apiUrl()).toBe('http://localhost:8082');
    expect(get).not.toHaveBeenCalled();
  });
});
