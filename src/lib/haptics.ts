import { Capacitor } from '@capacitor/core';

type Pattern = 'tap' | 'success' | 'pop' | 'warning';

const WEB_PATTERNS: Record<Pattern, number | number[]> = {
  tap: 10,
  success: [12, 40, 18],
  pop: [8, 30, 14, 30, 40],
  warning: [30, 60, 30],
};

/** Real haptics on iOS/Android (Taptic Engine), vibration on Android web, silent elsewhere. */
export async function haptic(p: Pattern) {
  if (Capacitor.isNativePlatform()) {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics');
    if (p === 'tap') return Haptics.impact({ style: ImpactStyle.Light });
    if (p === 'warning') return Haptics.notification({ type: NotificationType.Warning });
    if (p === 'success') return Haptics.notification({ type: NotificationType.Success });
    await Haptics.impact({ style: ImpactStyle.Heavy });
    setTimeout(() => Haptics.impact({ style: ImpactStyle.Medium }), 90);
    setTimeout(() => Haptics.notification({ type: NotificationType.Success }), 220);
    return;
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(WEB_PATTERNS[p]);
}
