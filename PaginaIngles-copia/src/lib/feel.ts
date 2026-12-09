/* Respuesta física al tocar: vibración corta en el teléfono. */
import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

const native = Capacitor.isNativePlatform()

export function tapFeel() {
  if (native) void Haptics.impact({ style: ImpactStyle.Light })
}

export function rightFeel() {
  if (native) void Haptics.notification({ type: NotificationType.Success })
  else navigator.vibrate?.(12)
}

export function wrongFeel() {
  if (native) void Haptics.notification({ type: NotificationType.Error })
  else navigator.vibrate?.([20, 40, 20])
}
