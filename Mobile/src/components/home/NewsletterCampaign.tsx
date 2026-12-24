import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { CheckCircle, CheckSquare, Square } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { ApiError } from '../../services/apiClient';
import { subscribeNewsletter, unsubscribeNewsletter } from '../../services/home';
import { brand } from '../../theme/colors';
import { useTheme } from '../../theme/theme';
import { PressableScale } from '../common/PressableScale';
import { ArtImage } from './ArtImage';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
type Phase = 'idle' | 'busy' | 'done';

/** Final home section — full-width campaign + glass subscription panel. No footer follows. */
export function NewsletterCampaign() {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>('subscribe');
  const [phase, setPhase] = useState<Phase>('idle');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const un = mode === 'unsubscribe';
  const submit = async () => {
    const e = email.trim();
    if (!EMAIL.test(e)) return setMsg({ text: 'Enter a valid email address.', ok: false });
    if (!un && !consent) return setMsg({ text: 'Please agree to receive emails to subscribe.', ok: false });
    setPhase('busy');
    setMsg(null);
    try {
      const r = un ? await unsubscribeNewsletter(e) : await subscribeNewsletter(e);
      setPhase('done');
      setMsg({ ok: true, text: r === 'already_subscribed' ? 'You’re already subscribed — thank you!' : r === 'unsubscribed' ? 'You’ve been unsubscribed.' : 'Welcome to The SLICKO Edit. Check your inbox.' });
    } catch (err) {
      setPhase('idle');
      setMsg({ ok: false, text: err instanceof ApiError && err.code === 'NOT_CONFIGURED' ? 'Subscriptions aren’t connected yet.' : 'Something went wrong. Please try again.' });
    }
  };

  return (
    <View style={{ height: Math.max(440, width * 1.15), justifyContent: 'flex-end' }}>
      <ArtImage image={{ imageKey: 'banner-newsletter' }} style={StyleSheet.absoluteFill} iconSize={64} />
      <LinearGradient colors={['transparent', brand.navy + 'D9']} locations={[0.15, 1]} style={StyleSheet.absoluteFill} />
      <View style={[styles.panel, { borderColor: 'rgba(255,255,255,0.35)' }]}>
        <BlurView intensity={45} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? 'rgba(16,24,57,0.6)' : 'rgba(255,255,255,0.72)' }]} />
        <Text accessibilityRole="header" style={[styles.h, { color: colors.textPrimary, fontFamily: serif }]}>The SLICKO Edit</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 13.5, marginTop: 2 }}>{un ? 'Enter your email to stop receiving updates.' : 'New drops, style notes and member-only offers.'}</Text>

        {phase === 'done' && msg ? (
          <View style={styles.done} accessibilityLiveRegion="polite"><CheckCircle size={26} weight="fill" color={colors.accent} /><Text style={{ color: colors.textPrimary, fontWeight: '600', flex: 1 }}>{msg.text}</Text></View>
        ) : (
          <>
            <TextInput value={email} onChangeText={(t) => { setEmail(t); setMsg(null); }} placeholder="Your email address" placeholderTextColor={colors.textMuted} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" accessibilityLabel="Email address" onSubmitEditing={submit} style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.card, borderColor: msg && !msg.ok ? colors.accent : colors.border }]} />
            {!un ? (
              <Pressable onPress={() => setConsent((c) => !c)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} style={styles.consent}>
                {consent ? <CheckSquare size={22} weight="fill" color={colors.accent} /> : <Square size={22} color={colors.textMuted} />}
                <Text style={{ flex: 1, color: colors.textSecondary, fontSize: 12 }}>I agree to receive marketing emails and accept the Privacy Policy. I can unsubscribe anytime.</Text>
              </Pressable>
            ) : null}
            {msg ? <Text accessibilityLiveRegion="polite" style={{ color: colors.accent, fontSize: 12.5, marginTop: 6 }}>{msg.text}</Text> : null}
            <PressableScale onPress={submit} disabled={phase === 'busy'} accessibilityRole="button" style={[styles.btn, { backgroundColor: colors.accent }]}>
              {phase === 'busy' ? <ActivityIndicator color="#fff" /> : <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{un ? 'Unsubscribe' : 'Subscribe'}</Text>}
            </PressableScale>
          </>
        )}
        <Text onPress={() => { setMode(un ? 'subscribe' : 'unsubscribe'); setPhase('idle'); setMsg(null); }} accessibilityRole="button" style={[styles.switch, { color: colors.textSecondary }]}>{un ? 'Back to subscribe' : 'Unsubscribe'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { marginHorizontal: 16, marginBottom: 16, borderRadius: 28, overflow: 'hidden', padding: 20, borderWidth: 1 },
  h: { fontSize: 28, fontWeight: '700' },
  input: { height: 50, borderRadius: 25, borderWidth: 1, paddingHorizontal: 18, fontSize: 15, marginTop: 14 },
  consent: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 12 },
  btn: { height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginTop: 14 },
  done: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 16 },
  switch: { textAlign: 'center', fontSize: 12, marginTop: 12, textDecorationLine: 'underline' },
});
