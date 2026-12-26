import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ludywonstudio.scanherb',
  appName: 'ScanHerb',
  webDir: 'dist',
  backgroundColor: '#F5F5F7',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
  },
  ios: {
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
    backgroundColor: '#F5F5F7',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#F5F5F7',
  },
};

export default config;
