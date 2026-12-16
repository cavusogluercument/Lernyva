import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bilvion.focus',
  appName: 'BILVION Focus',
  webDir: 'public',
  backgroundColor: '#0d1020',
  android: {
    allowMixedContent: false
  },
  server: {
    androidScheme: 'https'
  }
};

export default config;
