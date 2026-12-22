import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SubScreen } from '../common/SubScreen';

/** Standard pushed Profile page: tinted canvas + back header + scrolling content. */
export function Page({ title, children }: { title: string; children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <SubScreen title={title}>
      <ScrollView contentContainerStyle={{ paddingTop: 6, paddingBottom: bottom + 32, gap: 14 }} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </SubScreen>
  );
}
