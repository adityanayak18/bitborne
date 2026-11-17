import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.openarc.bitborne',
  appName: 'Bitborne',
  webDir: 'out', // Next.js static export output
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_bitborne', iconColor: '#8B5CF6' },
    FirebaseMessaging: { presentationOptions: ['badge', 'sound', 'alert'] },
    FirebaseAuthentication: { skipNativeAuth: false, providers: ['google.com', 'password'] },
  },
};

export default config;
