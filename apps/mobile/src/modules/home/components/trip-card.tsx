import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import type { HomeTrip } from '../home.types';
import { homeCardStyles } from './home-card';

export function TripCard({
  trip,
  onPress,
}: {
  trip: HomeTrip;
  onPress?: () => void;
}) {
  const { t } = useI18n();
  const avatars =
    trip.members.length <= 2
      ? trip.members
      : [trip.members[0], trip.members[trip.members.length - 1]];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        homeCardStyles.card,
        pressed && homeCardStyles.pressed,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.identity}>
          {trip.imageUrl ? (
            <Image
              source={trip.imageUrl}
              style={styles.image}
              contentFit="cover"
            />
          ) : null}
          <View style={styles.titleBlock}>
            <Text numberOfLines={1} style={styles.name}>
              {trip.name}
            </Text>
            <View style={styles.dateRow}>
              {trip.dates ? (
                <Text style={styles.date}>{trip.dates}</Text>
              ) : null}
              {trip.isPersonal ? (
                <Text style={styles.personal}>
                  {t('groups.form.typePersonal')}
                </Text>
              ) : null}
            </View>
          </View>
        </View>
        {trip.isPersonal ? null : (
          <View style={styles.people}>
            {avatars.map((member) =>
              member.image ? (
                <Image
                  key={member.id}
                  source={member.image}
                  style={[styles.avatar, styles.avatarStacked]}
                  contentFit="cover"
                />
              ) : (
                <View
                  key={member.id}
                  style={[styles.avatar, styles.avatarStacked]}
                >
                  <Text style={styles.avatarText}>
                    {toInitials(member.name)}
                  </Text>
                </View>
              ),
            )}
            <View style={[styles.avatar, styles.extra]}>
              <Text style={styles.avatarText}>
                +{Math.max(0, trip.members.length - avatars.length)}
              </Text>
            </View>
          </View>
        )}
      </View>
      {trip.isPersonal ? null : <TripBalances trip={trip} />}
    </Pressable>
  );
}

function TripBalances({ trip }: { trip: HomeTrip }) {
  if (!trip.balanceItems || trip.balanceItems.length === 0) {
    return trip.emptyLabel ? (
      <Text style={styles.emptyLabel}>{trip.emptyLabel}</Text>
    ) : null;
  }
  return (
    <View style={styles.balanceBlock}>
      {trip.balanceLabel ? (
        <Text numberOfLines={1} style={styles.balanceLabel}>
          {trip.balanceLabel}
        </Text>
      ) : null}
      <View style={styles.balanceItems}>
        {trip.balanceItems.map((balance) => (
          <Text
            key={`${balance.person}-${balance.amount}`}
            numberOfLines={1}
            style={styles.balance}
          >
            <Text style={styles.balancePerson}>{balance.person}</Text>{' '}
            {balance.amount}
          </Text>
        ))}
      </View>
      {trip.balanceOverflowLabel ? (
        <Text style={styles.overflow}>{trip.balanceOverflowLabel}</Text>
      ) : null}
    </View>
  );
}

function toInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

const balanceGreen = '#047857';

const styles = StyleSheet.create({
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  identity: {
    alignItems: 'flex-start',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  image: { borderRadius: radii['2xl'], height: 48, width: 48 },
  titleBlock: { flex: 1 },
  name: {
    color: colors.foreground,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
  },
  dateRow: { alignItems: 'center', flexDirection: 'row', gap: 8, marginTop: 4 },
  date: { color: colors.foreground, fontSize: 12, lineHeight: 16 },
  personal: {
    backgroundColor: '#FFF1F2',
    borderRadius: radii.full,
    color: '#E11D48',
    fontSize: 10,
    fontWeight: '500',
    lineHeight: 16,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  people: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 32,
  },
  avatarStacked: { marginRight: -6 },
  avatarText: {
    color: colors.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  extra: {
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    backgroundColor: colors.card,
  },
  balanceBlock: { gap: 8, marginTop: 16 },
  balanceLabel: {
    color: balanceGreen,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  balanceItems: { gap: 4 },
  balance: { color: balanceGreen, fontSize: 12, lineHeight: 16 },
  balancePerson: { color: '#4C4C4C' },
  overflow: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  emptyLabel: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
    marginTop: 16,
  },
});
