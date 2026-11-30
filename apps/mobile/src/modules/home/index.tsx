import {
  ArrowMoveUpRightIcon,
  BellIcon,
  CompassIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMinimizeOnScroll } from 'expo-glass-tabs';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ActionCard, HomeSection } from './components/home-card';
import { HomeEmptyState } from './components/home-empty-state';
import { DebtCard, ExpenseCard } from './components/summary-cards';
import { TripCard } from './components/trip-card';
import { useHomeData } from './hooks/use-home-data';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { data, error, isLoading, reload } = useHomeData();
  const onScroll = useMinimizeOnScroll();
  const { data: session } = authClient.useSession();
  const userName = useMemo(
    () =>
      (
        session as { user?: { name?: string | null } } | null
      )?.user?.name?.trim() || t('home.fallbackUser'),
    [session, t],
  );
  const hasGroups = (data?.trips.length ?? 0) > 0;
  const openNewGroup = () =>
    router.push({
      pathname: '/groups/new',
      params: { from: 'home' },
    } as never);

  if (isLoading && !data) {
    return (
      <View style={styles.loading}>
        <Spinner color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <Animated.ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => void reload()}
            tintColor={colors.primary}
          />
        }
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {t('home.greeting')} <Text style={styles.name}>{userName}</Text>
            </Text>
            <Text style={styles.welcome}>{t('home.welcome')}</Text>
          </View>
          <Pressable
            accessibilityLabel={t('home.notificationsAria')}
            accessibilityRole="button"
            onPress={() => router.push('/notifications' as never)}
            style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
          >
            <HugeiconsIcon
              icon={BellIcon}
              size={16}
              color={colors.foreground}
            />
            {(data?.unreadNotifications ?? 0) > 0 ? (
              <View style={styles.dot} />
            ) : null}
          </Pressable>
        </View>

        <View
          accessibilityLabel={t('home.quickActionsAria')}
          style={styles.actions}
        >
          <ActionCard
            icon={CompassIcon}
            title={t('home.createNewGroup')}
            onPress={openNewGroup}
          />
          <ActionCard
            icon={ArrowMoveUpRightIcon}
            title={t('home.createExpense')}
            variant="primary"
            onPress={() =>
              router.push({
                pathname: '/expenses/new',
                params: { from: 'home' },
              } as never)
            }
          />
        </View>

        {error ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void reload()}
            style={styles.error}
          >
            <Text style={styles.errorText}>{error}. Toca para reintentar.</Text>
          </Pressable>
        ) : null}

        {!hasGroups ? (
          <HomeEmptyState onCreate={openNewGroup} />
        ) : (
          <>
            {data && data.expenses.length > 0 ? (
              <HomeSection
                spacing="compact"
                title={t('home.recentExpenses')}
                onViewAll={() => router.push('/expenses/friends' as never)}
              >
                <View style={styles.stack}>
                  {data.expenses.map((item) => (
                    <ExpenseCard
                      key={item.id}
                      item={item}
                      onPress={() =>
                        router.push({
                          pathname:
                            '/expenses/friends/[quickSplitId]/[expenseId]',
                          params: {
                            quickSplitId: item.quickSplitId,
                            expenseId: item.id,
                            from: 'home',
                          },
                        } as never)
                      }
                    />
                  ))}
                </View>
              </HomeSection>
            ) : null}
            <HomeSection
              title={t('home.recentGroups')}
              onViewAll={() => router.push('/spaces' as never)}
            >
              <View style={styles.stack}>
                {data?.trips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    onPress={() => router.push(`/groups/${trip.id}` as never)}
                  />
                ))}
              </View>
            </HomeSection>
            {data && data.debts.length > 0 ? (
              <HomeSection
                title={t('home.recentDebts')}
                onViewAll={() => router.push('/debts' as never)}
              >
                <View style={styles.stack}>
                  {data.debts.map((debt) => (
                    <DebtCard
                      key={debt.id}
                      item={debt}
                      onPress={() => router.push(`/debts/${debt.id}` as never)}
                    />
                  ))}
                </View>
              </HomeSection>
            ) : null}
          </>
        )}
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
    // Keep the last card above the floating glass tab bar.
    paddingBottom: 152,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { color: colors.foreground, fontSize: 18, lineHeight: 28 },
  name: { color: colors.primary, fontWeight: '600' },
  welcome: { color: '#626262', fontSize: 12, lineHeight: 16 },
  bell: {
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ translateY: 1 }] },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  actions: { flexDirection: 'row', gap: 16, marginTop: 32 },
  stack: { gap: 16 },
  error: {
    marginTop: 18,
    borderRadius: radii.xl,
    backgroundColor: '#FFF0F3',
    padding: 12,
  },
  errorText: { color: '#A00036', fontSize: 13 },
});
