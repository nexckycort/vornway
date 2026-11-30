import type { ConfigContext, ExpoConfig } from 'expo/config';

const EAS_PROJECT_ID = 'e542d974-339e-4cb5-8ff3-25b832567759';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Vornway',
  slug: 'vornway',
  owner: 'vornway',
  // Release CI sets it from the mobile/v* tags; the fingerprint ignores it.
  version: process.env.MOBILE_VERSION ?? '0.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'vornway',
  userInterfaceStyle: 'automatic',
  runtimeVersion: { policy: 'fingerprint' },
  updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` },
  extra: { eas: { projectId: EAS_PROJECT_ID } },
  ios: {
    bundleIdentifier: 'com.vornway.app',
    icon: './assets/expo.icon',
  },
  android: {
    package: 'com.vornway.app',
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    '@react-native-vector-icons/ionicons',
    'expo-camera',
    'expo-notifications',
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#208AEF',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
