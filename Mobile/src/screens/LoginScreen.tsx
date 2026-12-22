import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Logo } from '../components/common/Logo';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SubScreen } from '../components/common/SubScreen';
import { signIn } from '../store/auth';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import { cleanMobile, isValidMobile } from '../utils/validation';

/**
 * Placeholder login: keeps the session on this device so the Profile can be built and tested.
 * TODO(backend): replace with mobile-number OTP login and register the token with setAuthTokenProvider.
 */
export default function LoginScreen() {
  const { colors, typography } = useTheme();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const valid = name.trim().length > 1 && isValidMobile(mobile);

  const submit = () => {
    if (!valid) return;
    signIn({ name: name.trim(), phone: cleanMobile(mobile) });
    if (router.canGoBack()) router.back();
    else router.replace('/profile');
  };

  const input = [styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }];
  return (
    <SubScreen title="Login / Sign up">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <Logo width={110} />
        <Text style={[typography.body, { color: colors.textSecondary }]}>Enter your details to continue.</Text>
        <View style={{ gap: 14 }}>
          <TextInput value={name} onChangeText={setName} placeholder="Full name" placeholderTextColor={colors.textMuted} autoCapitalize="words" style={input} accessibilityLabel="Full name" />
          <TextInput value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" placeholderTextColor={colors.textMuted} keyboardType="phone-pad" maxLength={13} style={input} accessibilityLabel="Mobile number" />
        </View>
        <PrimaryButton label="Continue" onPress={submit} disabled={!valid} />
      </KeyboardAvoidingView>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: GUTTER + 4, paddingTop: 24, gap: 18 },
  input: { height: 52, borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15 },
});
