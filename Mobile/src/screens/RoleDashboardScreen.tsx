import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { SubScreen } from '../components/common/SubScreen';
import { logout } from '../services/auth';
import { getAdminDashboard } from '../services/admin';
import { getSellerDashboard } from '../services/seller';
import { useAuth } from '../store/auth';
import { useTheme } from '../theme/theme';

type Props = { role: 'seller' | 'admin' };
export default function RoleDashboardScreen({ role }: Props) {
  const { colors, typography } = useTheme();
  const { user, role: actualRole, hydrated } = useAuth();
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!hydrated) return;
    if (!user || actualRole !== role) { router.replace('/login'); return; }
    let active = true;
    (role === 'seller' ? getSellerDashboard() : getAdminDashboard())
      .then(value => { if (active) setData(value); })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Unable to load dashboard'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [hydrated, actualRole, role, user?.id]);
  return (
    <SubScreen title={role === 'seller' ? 'Seller Dashboard' : 'Admin Dashboard'}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={[typography.heading, { color: colors.textPrimary }]}>{user?.name || role}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{user?.email}</Text>
        {loading ? <ActivityIndicator color={colors.accent} /> : error ? <Text style={{ color: colors.accent }}>{error}</Text> :
          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text selectable style={[typography.body, { color: colors.textPrimary }]}>{JSON.stringify(data, null, 2)}</Text>
          </View>}
        <PrimaryButton label="Log out" onPress={async () => { await logout(); router.replace('/login'); }} />
      </ScrollView>
    </SubScreen>
  );
}
const styles = StyleSheet.create({ body: { padding: 20, gap: 16 }, panel: { borderWidth: 1, borderRadius: 16, padding: 14 } });
