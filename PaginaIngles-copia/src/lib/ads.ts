/* Publicidad: solo en las apps, al terminar una actividad y nunca a menores de 13.
   Si algo falla, la app sigue como si nada. */
import { Capacitor } from '@capacitor/core'
import { AD_GAP_MS, AD_UNITS, ADS_TESTING } from '@/config'
import { ageOf } from './age'
import { useApp } from './store'

const platform = Capacitor.getPlatform()
const native = platform === 'android' || platform === 'ios'
let ready = false
let starting: Promise<void> | undefined
let last = 0

/** Sin fecha de nacimiento conocida se trata como menor: no se muestran anuncios. */
export function adsAllowed(birth = useApp.getState().profile.birth): boolean {
  return !!birth && ageOf(birth) >= 13
}

/** Decide si toca un anuncio ahora. */
export const adDue = (now: number, previous: number, gap = AD_GAP_MS) => now - previous >= gap

async function start() {
  const { AdMob, AdmobConsentStatus } = await import('@capacitor-community/admob')
  await AdMob.initialize({ initializeForTesting: ADS_TESTING })
  const info = await AdMob.requestConsentInfo()
  if (info.isConsentFormAvailable && info.status === AdmobConsentStatus.REQUIRED) await AdMob.showConsentForm()
  ready = true
  await prepare()
}

async function prepare() {
  const { AdMob } = await import('@capacitor-community/admob')
  await AdMob.prepareInterstitial({ adId: platform === 'ios' ? AD_UNITS.ios : AD_UNITS.android, isTesting: ADS_TESTING })
}

/** Se prepara en segundo plano, para que el anuncio no haga esperar. */
export function warmUpAds() {
  if (!native || !adsAllowed() || starting) return
  starting = start().catch(() => undefined)
}

/** Muestra un anuncio al cerrar una actividad, si corresponde. */
export async function showAd(wanted = true): Promise<void> {
  if (!wanted || !native || !ready || !adsAllowed() || !adDue(Date.now(), last)) return
  try {
    const { AdMob } = await import('@capacitor-community/admob')
    last = Date.now()
    await AdMob.showInterstitial()
    void prepare().catch(() => undefined)
  } catch {
    /* sin anuncio cargado: se sigue */
  }
}
