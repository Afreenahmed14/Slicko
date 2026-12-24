import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { MagnifyingGlass, SlidersHorizontal, X } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useTheme } from '../../theme/theme';
import { IconButton } from '../common/IconButton';

/** Floating glass-style search field + filter shortcut. */
export function SearchBar() {
  const { colors, isDark } = useTheme();
  const [q, setQ] = useState('');

  const submit = () => {
    const query = q.trim();
    if (query) router.push({ pathname: '/search', params: { q: query } });
  };

  return (
    <View style={styles.row}>
      <View style={[styles.glass, { borderColor: colors.glassBorder }]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.glass }]} />
        </View>
        <View style={styles.above}>
          <MagnifyingGlass size={22} color={colors.textPrimary} weight="regular" />
        </View>
        <TextInput
          value={q}
          onChangeText={setQ}
          onSubmitEditing={submit}
          placeholder="Search for fashion, brands, collections..."
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search products"
          style={[styles.input, styles.above, { color: colors.textPrimary }]}
        />
        {q.length > 0 ? (
          <Pressable onPress={() => setQ('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
            <X size={18} color={colors.textMuted} weight="bold" />
          </Pressable>
        ) : null}
      </View>
      <IconButton
        icon={SlidersHorizontal}
        label="Open search filters"
        filled
        size={54}
        radius={20}
        onPress={() => router.push({ pathname: '/search', params: { filters: '1', ...(q.trim() ? { q: q.trim() } : null) } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20 },
  glass: {
    flex: 1,
    height: 54,
    borderRadius: 27,
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    zIndex: 0,
  },
  above: { zIndex: 2 },
  input: { flex: 1, fontSize: 15, height: '100%', paddingVertical: 0 },
});
