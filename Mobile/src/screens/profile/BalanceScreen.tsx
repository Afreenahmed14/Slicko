import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { CaretDown, CaretRight, CaretUp, CreditCard, Lightning, ShoppingBag } from 'phosphor-react-native';
import type { Icon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '../../components/common/PressableScale';
import { SubScreen } from '../../components/common/SubScreen';
import { IconBadge } from '../../components/profile/IconBadge';
import { lavender } from '../../components/profile/tokens';
import { Balance, getBalance } from '../../services/profile';
import { useTheme } from '../../theme/theme';
import { formatPrice } from '../../utils/format';

const HELP = [
  ['How to get SLICKO Balance?', 'Choose SLICKO Balance as the refund option while returning a product.'],
  ['How to use it on the next order?', 'At checkout, your balance is taken off the amount payable.'],
  ['Why use SLICKO Balance?', 'Refunds reach you faster and are ready for your next order.'],
];

/** Own explainer clip (11 s, silent). Plays when the customer presses play. */
function HowVideo() {
  const player = useVideoPlayer(require('../../assets/videos/balance-how.mp4'));
  return <VideoView player={player} nativeControls contentFit="contain" style={styles.video} />;
}

/** Own checkout clip (12 s, silent): switch Balance on at checkout and pay only the rest. */
function UseVideo() {
  const player = useVideoPlayer(require('../../assets/videos/balance-use.mp4'));
  return <VideoView player={player} nativeControls contentFit="contain" style={styles.video} />;
}

/** The three reasons, side by side as small cards. The last one (the payoff) is highlighted with the premium orange badge. */
const WHY: { icon: Icon; title: string; text: string; highlight?: boolean }[] = [
  { icon: CreditCard, title: 'No payment details', text: 'No bank or card needed' },
  { icon: Lightning, title: 'Faster refunds', text: 'Reaches you faster' },
  { icon: ShoppingBag, title: 'Next order', text: 'Taken off at checkout', highlight: true },
];

function WhyUse() {
  const { colors, typography, isDark } = useTheme();
  return (
    <View style={styles.why}>
      {WHY.map((w) => (
        <View key={w.title} style={[styles.whyCard, { backgroundColor: w.highlight ? (isDark ? colors.surfaceMuted : lavender) : colors.surface, borderColor: w.highlight ? colors.accent : colors.border }]}>
          <IconBadge icon={w.icon} size={40} active={w.highlight} />
          <Text style={[typography.caption, styles.whyTitle, { color: colors.textPrimary }]}>{w.title}</Text>
          <Text style={[typography.caption, styles.whyText, { color: colors.textSecondary }]}>{w.text}</Text>
        </View>
      ))}
    </View>
  );
}

/** Refund wallet. It can’t be withdrawn or topped up. */
export default function BalanceScreen() {
  const { colors, typography } = useTheme();
  const [data, setData] = useState<Balance | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(2);
  useEffect(() => {
    getBalance().then(setData).catch(() => setFailed(true));
  }, []);
  const card = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }];
  const head = [typography.body, { color: colors.textPrimary, fontWeight: '700' as const, flex: 1 }];
  const sub = [typography.body, { color: colors.textSecondary }];

  return (
    <SubScreen title="SLICKO Balance">
      <ScrollView contentContainerStyle={styles.list}>
        <View style={[card, { alignItems: 'center', paddingVertical: 24 }]}>
          <Text style={sub}>Your Balance</Text>
          <Text style={[styles.amount, { color: colors.textPrimary }]}>{data ? formatPrice(data.amount) : failed ? 'Couldn’t load' : '…'}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 6 }]}>Refund credits only. Can’t be withdrawn or topped up.</Text>
        </View>
        {data?.entries.map((e) => (
          <View key={e.id} style={card}>
            <Text style={head}>{e.title}</Text>
            <Text style={sub}>{e.date}, {e.amount > 0 ? '+' : '−'}{formatPrice(Math.abs(e.amount))}</Text>
          </View>
        ))}
        {HELP.map(([q, a], i) => {
          const Caret = open === i ? CaretUp : CaretDown;
          return (
            <PressableScale key={q} scaleTo={0.99} onPress={() => setOpen(open === i ? -1 : i)} accessibilityRole="button" accessibilityState={{ expanded: open === i }} style={card}>
              <View style={styles.row}><Text style={head}>{q}</Text><Caret size={18} color={colors.textMuted} /></View>
              {open === i && i !== 2 ? <Text style={[sub, { marginTop: 8 }]}>{a}</Text> : null}
              {open === i && i === 0 ? <HowVideo /> : null}
              {open === i && i === 1 ? <UseVideo /> : null}
              {open === i && i === 2 ? <WhyUse /> : null}
            </PressableScale>
          );
        })}
        {[['Terms of Use', '/profile/policies-licenses'], ['FAQs', '/profile/faqs']].map(([label, href]) => (
          <PressableScale key={label} scaleTo={0.99} onPress={() => router.push(href as never)} accessibilityRole="button" style={card}>
            <View style={styles.row}><Text style={head}>{label}</Text><CaretRight size={18} color={colors.textMuted} /></View>
          </PressableScale>
        ))}
      </ScrollView>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 10, paddingBottom: 40 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  video: { width: '100%', aspectRatio: 16 / 9, marginTop: 12, borderRadius: 10 },
  amount: { fontSize: 36, fontWeight: '800', marginTop: 4 },
  why: { flexDirection: 'row', gap: 8, marginTop: 12 },
  whyCard: { flex: 1, alignItems: 'center', borderRadius: 14, borderWidth: 1.5, paddingVertical: 14, paddingHorizontal: 6 },
  whyTitle: { fontWeight: '700', textAlign: 'center', marginTop: 10 },
  whyText: { textAlign: 'center', marginTop: 3 },
});
