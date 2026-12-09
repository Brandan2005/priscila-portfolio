import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.pmbenglish.app',
  appName: 'PMB English',
  webDir: 'dist',
  backgroundColor: '#14302b',
  android: { allowMixedContent: false, webContentsDebuggingEnabled: false },
  ios: { contentInset: 'never', limitsNavigationsToAppBoundDomains: false },
  plugins: {
    // La app oculta esta pantalla cuando ya puede mostrar su apertura animada.
    SplashScreen: { launchAutoHide: false, backgroundColor: '#14302b', showSpinner: false, androidScaleType: 'CENTER_INSIDE' },
  },
}

export default config
