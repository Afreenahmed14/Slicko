/** Social + app-store links come from environment config — nothing is hardcoded. */
export const SOCIAL_LINKS = [
  { id: 'instagram', label: 'Instagram', url: process.env.EXPO_PUBLIC_SOCIAL_INSTAGRAM },
  { id: 'facebook', label: 'Facebook', url: process.env.EXPO_PUBLIC_SOCIAL_FACEBOOK },
  { id: 'youtube', label: 'YouTube', url: process.env.EXPO_PUBLIC_SOCIAL_YOUTUBE },
  { id: 'pinterest', label: 'Pinterest', url: process.env.EXPO_PUBLIC_SOCIAL_PINTEREST },
].filter((l): l is { id: string; label: string; url: string } => !!l.url);

export const APP_LINKS = [
  { id: 'ios', label: 'App Store', url: process.env.EXPO_PUBLIC_APP_STORE_URL },
  { id: 'android', label: 'Google Play', url: process.env.EXPO_PUBLIC_PLAY_STORE_URL },
].filter((l): l is { id: string; label: string; url: string } => !!l.url);
