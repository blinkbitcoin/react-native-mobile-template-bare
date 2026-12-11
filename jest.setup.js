// React Native's Jest preset has no stand-in for the native settings store,
// which Settings reaches as soon as it loads, so a test that touches Settings
// gets this one: nothing stored unless a test says otherwise.
jest.mock('react-native/Libraries/Settings/Settings', () => ({
  __esModule: true,
  default: { get: jest.fn(), set: jest.fn(), watchKeys: jest.fn(), clearWatch: jest.fn() },
}));
