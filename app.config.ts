import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withAndroidManifest } from 'expo/config-plugins';
import { version } from './package.json';

const OVER_HTTPS = process.env.EXPO_PUBLIC_API_URL?.startsWith('https:') ?? false;

/** Номер сборки для Android: 1.2.3 → 10203. Растёт вместе с версией, поэтому отдельно его не ведут. */
function versionCode() {
  const parts = /^(\d+)\.(\d{1,2})\.(\d{1,2})$/.exec(version);
  if (!parts) {
    throw new Error(`Версия ${version} не подходит: нужны три числа, второе и третье не больше 99.`);
  }
  const [, major, minor, patch] = parts.map(Number);
  return major * 10_000 + minor * 100 + patch;
}

/**
 * Настройки из app.json и версия из package.json. Обмен по HTTP разрешён, только если сборка сделана для сервера
 * без HTTPS.
 */
export default ({ config }: ConfigContext): ExpoConfig =>
  withAndroidManifest(
    { ...(config as ExpoConfig), version, android: { ...config.android, versionCode: versionCode() } },
    (android) => {
      const application = android.modResults.manifest.application?.[0];
      if (application) {
        application.$['android:usesCleartextTraffic'] = OVER_HTTPS ? 'false' : 'true';
      }
      return android;
    },
  );
