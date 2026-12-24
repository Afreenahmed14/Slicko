import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Logo } from '../components/common/Logo';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SubScreen } from '../components/common/SubScreen';
import { customerLogin, customerRegister, sellerLogin, sellerRegister, AuthError } from '../services/auth';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';

type Role = 'customer' | 'seller' | 'admin';
export default function LoginScreen() {
  const { colors, typography } = useTheme();
  const [role, setRole] = useState<Role>('customer');
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [storeName, setStoreName] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const isSellerRegister = role === 'seller' && register;
  const valid = Boolean(email.includes('@') && password.length >= 8 &&
    (!register || (name.trim().length > 1 && phone.trim().length >= 7)) &&
    (!isSellerRegister || (storeName.trim().length >= 2 && line1.trim() && city.trim() && state.trim() && postalCode.trim())));

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      let session: { role?: string } | undefined;
      if (register && role === 'customer') {
        session = await customerRegister({ firstName: name.trim().split(/\s+/)[0], lastName: name.trim().split(/\s+/).slice(1).join(' '), email, phone, password });
      } else if (isSellerRegister) {
        const result = await sellerRegister({
          firstName: name.trim().split(/\s+/)[0], lastName: name.trim().split(/\s+/).slice(1).join(' '),
          email, password, storeName: storeName.trim(), contactName: name.trim(), phone,
          address: { line1: line1.trim(), city: city.trim(), state: state.trim(), postalCode: postalCode.trim(), country: 'India' },
        });
        setNotice(`Seller application submitted (${result.seller.status}). An admin must approve it before seller login.`);
        setRegister(false); setRole('seller'); setBusy(false); return;
      } else if (role === 'seller') {
        session = await sellerLogin(email, password);
      } else {
        session = await customerLogin(email, password); // Admin accounts use the standard auth endpoint too.
      }
      if (session?.role === 'seller') router.replace('/seller-dashboard');
      else if (session?.role === 'admin') router.replace('/admin-dashboard');
      else if (session?.role === 'customer') router.replace('/(tabs)/home');
      else throw new AuthError('This account role cannot access the mobile customer, seller or admin app.');
    } catch (e) {
      setError(e instanceof AuthError ? e.message : 'Unable to sign in. Please try again.');
    } finally { setBusy(false); }
  };

  const fieldStyle = [styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: colors.border }];
  const field = (value: string, onChangeText: (v: string) => void, placeholder: string, extra: object = {}) => (
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted}
      autoCapitalize="none" style={fieldStyle} {...extra} />
  );
  return (
    <SubScreen title={register ? (isSellerRegister ? 'Seller Registration' : 'Create Account') : 'Login'}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
          <Logo width={110} />
          <Text style={[typography.body, { color: colors.textSecondary }]}>Sign in with your SLICKO account.</Text>
          <View style={styles.roles}>
            {(['customer', 'seller', 'admin'] as Role[]).map(item => (
              <Text key={item} onPress={() => { setRole(item); setRegister(false); setError(''); setNotice(''); }}
                style={[styles.role, { color: role === item ? colors.surface : colors.textSecondary, backgroundColor: role === item ? colors.accent : colors.surface, borderColor: colors.border }]}>
                {item[0].toUpperCase() + item.slice(1)}
              </Text>
            ))}
          </View>
          {register || isSellerRegister ? field(name, setName, 'Full name', { autoCapitalize: 'words' }) : null}
          {field(email, setEmail, 'Email address', { keyboardType: 'email-address' })}
          {register || role === 'seller' ? field(phone, setPhone, 'Mobile number', { keyboardType: 'phone-pad' }) : null}
          {field(password, setPassword, 'Password (minimum 8 characters)', { secureTextEntry: true, autoCapitalize: 'none' })}
          {isSellerRegister ? (
            <>
              {field(storeName, setStoreName, 'Store name')}
              {field(line1, setLine1, 'Pickup address')}
              {field(city, setCity, 'City')}
              {field(state, setState, 'State')}
              {field(postalCode, setPostalCode, 'PIN code', { keyboardType: 'number-pad' })}
            </>
          ) : null}
          {error ? <Text style={{ color: colors.accent }}>{error}</Text> : null}
          {notice ? <Text style={{ color: colors.textSecondary }}>{notice}</Text> : null}
          {busy ? <ActivityIndicator color={colors.accent} /> : <PrimaryButton label={register ? 'Create account' : 'Continue'} onPress={submit} disabled={!valid} />}
          {role !== 'admin' ? (
            <Text onPress={() => { setRegister(v => !v); setError(''); setNotice(''); }}
              style={[typography.body, { color: colors.accent, textAlign: 'center' }]}>
              {register ? 'Already have an account? Login' : role === 'seller' ? 'New seller? Apply for an account' : 'New to SLICKO? Create account'}
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SubScreen>
  );
}
const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: GUTTER + 4, paddingTop: 24 },
  input: { minHeight: 52, borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15 },
  roles: { flexDirection: 'row', gap: 8 },
  role: { flex: 1, textAlign: 'center', overflow: 'hidden', borderWidth: 1, borderRadius: 18, paddingVertical: 10, textTransform: 'capitalize' },
});
