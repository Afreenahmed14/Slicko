import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { Camera } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { PressableScale } from '../components/common/PressableScale';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SubScreen } from '../components/common/SubScreen';
import { Avatar } from '../components/profile/Avatar';
import { updateUser, useAuth } from '../store/auth';
import { GUTTER } from '../theme/spacing';
import { useTheme } from '../theme/theme';
import { cleanMobile, isValidMobile } from '../utils/validation';

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/** Edit photo, name, mobile number and email. Saved on this device (TODO(backend): PATCH the account too). */
export default function EditProfileScreen() {
  const { colors, typography } = useTheme();
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [msg, setMsg] = useState<string | null>(null);

  const err = {
    name: name.trim().length < 2 ? 'Enter your name' : '',
    phone: phone.trim() && !isValidMobile(phone) ? 'Enter a valid 10-digit mobile number' : '',
    email: email.trim() && !isEmail(email.trim()) ? 'Enter a valid email address' : '',
  };
  const ok = !err.name && !err.phone && !err.email;

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return setMsg('Allow photo access in Settings to choose a profile photo.');
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
    const a = r.canceled ? null : r.assets[0];
    if (a?.base64) {
      updateUser({ photo: `data:image/jpeg;base64,${a.base64}` });
      setMsg(null);
    }
  };

  const save = () => {
    if (!ok) return;
    updateUser({ name: name.trim(), phone: phone.trim() ? cleanMobile(phone) : undefined, email: email.trim() || undefined });
    router.back();
  };

  const field = (label: string, value: string, set: (v: string) => void, error: string, props: object = {}) => (
    <View>
      <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700', marginBottom: 6, marginLeft: 4 }]}>{label}</Text>
      <TextInput value={value} onChangeText={set} accessibilityLabel={label} placeholderTextColor={colors.textMuted} style={[styles.input, { color: colors.textPrimary, backgroundColor: colors.surface, borderColor: error ? colors.accent : colors.border }]} {...props} />
      {error ? <Text style={[typography.caption, { color: colors.accent, marginTop: 4, marginLeft: 4 }]}>{error}</Text> : null}
    </View>
  );

  return (
    <SubScreen title="Edit Profile">
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.photo}>
          <PressableScale onPress={pickPhoto} accessibilityRole="button" accessibilityLabel="Change profile photo">
            <Avatar name={name || 'S'} photo={user?.photo} size={104} />
            <View style={[styles.cam, { backgroundColor: colors.accent, borderColor: colors.background }]}>
              <Camera size={16} weight="fill" color="#FFFFFF" />
            </View>
          </PressableScale>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            <PressableScale onPress={pickPhoto} accessibilityRole="button">
              <Text style={{ color: colors.accent, fontWeight: '800' }}>{user?.photo ? 'Change photo' : 'Add photo'}</Text>
            </PressableScale>
            {user?.photo ? (
              <PressableScale onPress={() => updateUser({ photo: undefined })} accessibilityRole="button">
                <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Remove</Text>
              </PressableScale>
            ) : null}
          </View>
        </View>
        {field('Full name', name, setName, name ? err.name : '', { autoCapitalize: 'words', placeholder: 'Your name' })}
        {field('Mobile number', phone, setPhone, err.phone, { keyboardType: 'phone-pad', placeholder: '10-digit mobile', maxLength: 13 })}
        {field('Email', email, setEmail, err.email, { keyboardType: 'email-address', autoCapitalize: 'none', placeholder: 'you@example.com' })}
        {msg ? <Text style={[typography.body, { color: colors.accent }]}>{msg}</Text> : null}
        <PrimaryButton label="Save changes" onPress={save} disabled={!ok} />
      </ScrollView>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: GUTTER, paddingTop: 10, paddingBottom: 40, gap: 16 },
  photo: { alignItems: 'center', gap: 10 },
  cam: { position: 'absolute', right: 0, bottom: 2, width: 32, height: 32, borderRadius: 16, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  input: { height: 52, borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 15 },
});
