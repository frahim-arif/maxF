
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.maxpay.app',
  appName: 'Maxpay',
  webDir: 'www',
  server: {
    url: 'https://maxpayinfo.in',
    cleartext: false
  }
};

export default config;
