import {
  CompassIcon,
  HomeIcon,
  UserGroupIcon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import {
  GlassTabBar,
  GlassTabButton,
  type GlassTabItem,
  renderFadingTabScreen,
  TabBarMinimizeProvider,
} from 'expo-glass-tabs';
import { useRouter } from 'expo-router';
import { TabList, TabSlot, Tabs, TabTrigger } from 'expo-router/ui';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

type TabItem = GlassTabItem & { href: string; glyph: IconSvgElement };

export default function AppTabs() {
  const router = useRouter();
  const { t } = useI18n();
  const items: TabItem[] = [
    {
      name: 'index',
      href: '/',
      label: t('bottomBar.home'),
      glyph: HomeIcon,
    },
    {
      name: 'friends',
      href: '/friends',
      label: t('bottomBar.friends'),
      glyph: UserGroupIcon,
    },
    {
      name: 'spaces',
      href: '/spaces',
      label: t('bottomBar.groups'),
      glyph: CompassIcon,
    },
    {
      name: 'profile',
      href: '/profile',
      label: t('bottomBar.profile'),
      glyph: UserIcon,
    },
  ];

  return (
    <TabBarMinimizeProvider>
      <Tabs>
        <TabSlot style={{ height: '100%' }} renderFn={renderFadingTabScreen} />
        <TabList asChild>
          <GlassTabBar
            haptics
            theme={{
              activeTint: colors.primary,
              inactiveTint: colors.subtle,
              highlight: 'rgba(255, 255, 255, 0.6)',
              glassTint: 'rgba(255, 255, 255, 0.55)',
              solidFallback: 'rgba(255, 255, 255, 0.96)',
            }}
            onIndexSelected={(index) => {
              const item = items[index];
              if (item) router.navigate(item.href as never);
            }}
          >
            {items.map(({ href, glyph, ...item }, index) => (
              <TabTrigger
                key={item.name}
                name={item.name}
                href={href as never}
                asChild
              >
                <GlassTabButton
                  item={{
                    ...item,
                    renderIcon: ({ tint, size }) => (
                      <HugeiconsIcon icon={glyph} color={tint} size={size} />
                    ),
                  }}
                  index={index}
                />
              </TabTrigger>
            ))}
          </GlassTabBar>
        </TabList>
      </Tabs>
    </TabBarMinimizeProvider>
  );
}
