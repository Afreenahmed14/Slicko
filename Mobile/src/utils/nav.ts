import { router } from 'expo-router';

/** Opens the results screen for a backend collection slug (new-arrivals, trending, offers…). */
export const openCollection = (collection: string, title?: string) =>
  router.push({ pathname: '/search', params: { collection, ...(title ? { title } : null) } });
export const openCategory = (category: string) => router.push({ pathname: '/search', params: { category } });
export const openExplore = () => router.navigate('/explore');
