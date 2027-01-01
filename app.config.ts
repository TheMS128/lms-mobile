import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withAndroidManifest } from 'expo/config-plugins';

const overHttps = process.env.EXPO_PUBLIC_API_URL?.startsWith('https:') ?? false;

/** Настройки из app.json. Обмен по HTTP разрешён, только если сборка сделана для сервера без HTTPS. */
export default ({ config }: ConfigContext): ExpoConfig =>
  withAndroidManifest(config as ExpoConfig, (android) => {
    const application = android.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = overHttps ? 'false' : 'true';
    }
    return android;
  });
