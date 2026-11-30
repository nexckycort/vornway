import type { ExpoConfig } from 'expo/config';
import { loadRepoEnv } from './scripts/load-repo-env.ts';
import { SPLASH } from './src/config/splash.ts';
import { fontFiles } from './src/theme/index.ts';

const EAS_PROJECT_ID = 'e542d974-339e-4cb5-8ff3-25b832567759';

type AppVariant = 'development' | 'preview' | 'production';

const repoEnv = loadRepoEnv();
Object.assign(process.env, repoEnv);

const APP_VARIANT = resolveAppVariant(repoEnv.APP_VARIANT);

const runtimeVersionPolicy =
  APP_VARIANT !== 'development' ||
  process.env.MOBILE_VERSION_POLICY === 'fingerprint'
    ? 'fingerprint'
    : 'appVersion';

const VARIANT_CONFIG = {
  development: {
    appName: 'Vornway Dev',
    bundleIdentifier: 'com.vornway.app.dev',
  },
  preview: {
    appName: 'Vornway Preview',
    bundleIdentifier: 'com.vornway.app.preview',
  },
  production: {
    appName: 'Vornway',
    bundleIdentifier: 'com.vornway.app',
  },
} as const;

function resolveAppVariant(value: string | undefined): AppVariant {
  switch (value) {
    case 'development':
    case 'preview':
    case 'production':
      return value;
    default:
      return 'production';
  }
}

const variant = VARIANT_CONFIG[APP_VARIANT];

const extra = {
  appVariant: APP_VARIANT,
  apiUrl:
    repoEnv.EXPO_PUBLIC_API_URL ??
    (APP_VARIANT === 'production' ? 'https://api.vornway.com' : undefined),
  eas: {
    projectId: EAS_PROJECT_ID,
  },
};

export type AppExtra = typeof extra;

const config: ExpoConfig = {
  name: variant.appName,
  slug: 'vornway',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'vornway',
  userInterfaceStyle: 'automatic',
  runtimeVersion: {
    // Fingerprint is slow per dev launch; preview/production keep it so OTAs match the native project.
    policy: runtimeVersionPolicy,
  },
  updates: { url: `https://u.expo.dev/${EAS_PROJECT_ID}` },
  ios: {
    bundleIdentifier: variant.bundleIdentifier,
  },
  android: {
    package: variant.bundleIdentifier,
    adaptiveIcon: {
      backgroundColor: SPLASH.backgroundColor,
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
    // The app never records audio: the camera only scans invite QR codes and the picker only picks photos.
    ['expo-camera', { microphonePermission: false, recordAudioAndroid: false }],
    ['expo-image-picker', { microphonePermission: false }],
    'expo-notifications',
    [
      'expo-font',
      {
        fonts: fontFiles.map(
          (name) =>
            `./node_modules/@expo-google-fonts/poppins/${name.split('_')[1]}/${name}.ttf`,
        ),
      },
    ],
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: SPLASH.backgroundColor,
        image: './assets/images/splash-icon.png',
        imageWidth: SPLASH.imageWidth,
      },
    ],
  ],
  extra,
  owner: 'vornway',
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
};

// Release CI sets the full version from the mobile/v* tags; fingerprint.config.js reads the major from the literal.
export default {
  ...config,
  version: repoEnv.MOBILE_VERSION ?? config.version,
} satisfies ExpoConfig;
