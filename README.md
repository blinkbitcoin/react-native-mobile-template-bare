# react-native-mobile-template-bare

The bare React Native test app for
[shared-workflows](https://github.com/blinkbitcoin/shared-workflows)' Self smoke.

**Not a starting point.** New apps start from
[react-native-mobile-template](https://github.com/blinkbitcoin/react-native-mobile-template).
This app exists so the shared workflows' bare React Native path runs for real
on hosted runners: `ios/` and `android/` committed as source, no Expo and no
dev client, Metro started with `react-native start`, and the iOS E2E app built
as Debug, loading its bundle from Metro. Self smoke runs this app's Checks,
Unit and E2E jobs beside the template's, and its release side too: Prepare
(version, build number and the bare fingerprint) and an unsigned Build iOS,
which archives the committed workspace as Release through the shared fastlane
lanes and verifies the result. `fastlane/` is there for that build: its
Fastfile is one import of `@blinkbitcoin/app-tooling`'s lanes, and its Appfile
reads the identifiers the workflows pass.

It is kept as small as that allows: a home screen, a details screen, a deep
link (`rnmtbare://details`), and a greeting fetched from a mock API. Each has
a Maestro flow under `.maestro/flows/`.

## Run it

```sh
mise install
pnpm install
(cd ios && bundle install && bundle exec pod install)
pnpm start          # Metro
pnpm dev:api        # the mock API, on MOCK_API_PORT, WORKFLOWS_MOCK_API_PORT or 8082
pnpm ios            # or: pnpm android
```

## Test it

```sh
pnpm test:coverage      # the app's tests, 100% coverage
pnpm test:scripts       # the mock API script's tests
pnpm test:e2e:ios       # the Maestro flows, with Metro and the mock API up
pnpm test:e2e:android
```

The E2E scripts run Maestro against the app already running on a simulator or
emulator, with Metro and the mock API up. CI launches it first, with Metro's
address and the mock API's port as launch arguments (shared-workflows'
`app-launch.sh`); the launch flow brings that instance forward, never a new
one.
