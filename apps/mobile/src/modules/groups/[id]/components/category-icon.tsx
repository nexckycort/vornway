import {
  BedIcon,
  BriefcaseBusinessIcon,
  CarIcon,
  GiftIcon,
  KitchenUtensilsIcon,
  LandmarkIcon,
  PartyIcon,
  PineTreeIcon,
  PlaneIcon,
  ShoppingBagIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/components/ui/text';

export const categoryIconOptions = [
  { id: 'food', icon: KitchenUtensilsIcon },
  { id: 'transport', icon: CarIcon },
  { id: 'hotel', icon: BedIcon },
  { id: 'party', icon: PartyIcon },
  { id: 'activities', icon: PineTreeIcon },
  { id: 'shopping', icon: ShoppingBagIcon },
  { id: 'travel', icon: PlaneIcon },
  { id: 'work', icon: BriefcaseBusinessIcon },
  { id: 'bank', icon: LandmarkIcon },
  { id: 'gift', icon: GiftIcon },
] as const;

export type CategoryIconId = (typeof categoryIconOptions)[number]['id'];

const categoryIconById = new Map(
  categoryIconOptions.map((option) => [option.id as string, option.icon]),
);

export const isDefaultCategoryIcon = (icon: string) =>
  categoryIconById.has(icon);

export function CategoryIcon({
  icon,
  color,
  size = 20,
  fallback = null,
}: {
  icon?: string | null;
  color: string;
  size?: number;
  fallback?: ReactNode;
}) {
  if (!icon) return fallback;
  const glyph = categoryIconById.get(icon);
  if (glyph) return <HugeiconsIcon icon={glyph} size={size} color={color} />;
  return <Text style={[styles.emoji, { color }]}>{icon}</Text>;
}

const styles = StyleSheet.create({
  emoji: { fontSize: 20, lineHeight: 24 },
});
