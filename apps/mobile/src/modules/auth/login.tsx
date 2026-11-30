import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient, getAuthCallbackURL } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { EmailOtpForm } from './email-otp-form';
import { GoogleIcon } from './google-icon';

const slideImages = [
  require('@/assets/images/login/slide-1.webp'),
  require('@/assets/images/login/slide-2.webp'),
] as const;

export default function LoginScreen() {
  const { replace } = useRouter();
  const { redirect } = useLocalSearchParams<{ redirect?: string }>();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const carouselRef = useRef<ScrollViewInstance>(null);
  const { data: session } = authClient.useSession();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The API turns the email form on while the store review is running; Google is the only sign-in otherwise.
  const { data: appConfig } = useQuery(api.appConfig.get.queryOptions());
  const showEmailLogin = __DEV__ || appConfig?.emailLogin === true;
  const destination =
    typeof redirect === 'string' && redirect.startsWith('/') && redirect !== '/'
      ? redirect
      : '/(tabs)';
  const slides = [
    {
      image: slideImages[0],
      title: t('login.onboarding.travelTitle'),
      description: t('login.onboarding.travelDescription'),
    },
    {
      image: slideImages[1],
      title: t('login.onboarding.expensesTitle'),
      description: t('login.onboarding.expensesDescription'),
    },
  ] as const;

  useEffect(() => {
    if (session) {
      replace(destination as never);
    }
  }, [destination, replace, session]);

  async function handleGoogleSignIn() {
    setError(null);
    setIsLoading(true);

    try {
      const result = await authClient.signIn.social({
        provider: 'google',
        callbackURL: getAuthCallbackURL(),
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      replace(destination as never);
    } catch (signInError) {
      console.error('Error signing in with Google:', signInError);
      setError(t('login.googleError'));
      setIsLoading(false);
    }
  }

  function handleSlideChange(offsetX: number) {
    const nextSlide = Math.round(offsetX / width);
    setCurrentSlide(Math.max(0, Math.min(slides.length - 1, nextSlide)));
  }

  function goToSlide(index: number) {
    carouselRef.current?.scrollTo({ x: index * width, animated: true });
    setCurrentSlide(index);
  }

  const current = slides[currentSlide] ?? slides[0];

  return (
    <View style={styles.container}>
      <ScrollView
        ref={carouselRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{ width: width * slides.length, height }}
        onMomentumScrollEnd={(event) =>
          handleSlideChange(event.nativeEvent.contentOffset.x)
        }
      >
        {slides.map((slide) => (
          <Image
            key={slide.title}
            source={slide.image}
            contentFit="cover"
            style={{ width, height }}
          />
        ))}
      </ScrollView>

      <View pointerEvents="none" style={styles.overlay} />

      <View
        pointerEvents="box-none"
        style={[styles.bottomContent, { paddingBottom: insets.bottom + 32 }]}
      >
        <View pointerEvents="none" style={styles.copy}>
          <Text style={styles.title}>{current.title}</Text>
          <Text style={styles.description}>{current.description}</Text>
        </View>

        <View
          style={styles.indicators}
          accessibilityRole="tablist"
          accessibilityLabel={t('login.slideProgress', {
            current: currentSlide + 1,
            total: slides.length,
          })}
        >
          {slides.map((slide, index) => (
            <Pressable
              key={slide.title}
              accessibilityRole="tab"
              accessibilityLabel={t('login.goToSlide', { slide: index + 1 })}
              accessibilityState={{ selected: index === currentSlide }}
              onPress={() => goToSlide(index)}
              style={[
                styles.indicator,
                index === currentSlide
                  ? styles.activeIndicator
                  : styles.inactiveIndicator,
              ]}
            />
          ))}
        </View>

        {showEmailLogin ? (
          <EmailOtpForm
            onError={setError}
            onSignedIn={() => replace(destination as never)}
          />
        ) : null}

        <Button
          accessibilityState={{ disabled: isLoading }}
          disabled={isLoading}
          onPress={handleGoogleSignIn}
          testID="continue-with-google"
          variant="outline"
          style={styles.googleButton}
        >
          {isLoading ? <Spinner color="#1E1E1E" /> : <GoogleIcon />}
          <Text style={styles.googleButtonText}>
            {isLoading ? t('login.redirecting') : t('login.continueWithGoogle')}
          </Text>
        </Button>

        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 480,
    backgroundColor: '#000000',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#000000',
    opacity: 0.5,
  },
  bottomContent: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'flex-end',
    gap: 16,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  copy: {
    gap: 4,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '600',
  },
  description: {
    color: '#BDBDBD',
    fontSize: 16,
    lineHeight: 24,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  indicator: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    opacity: 0.8,
  },
  activeIndicator: {
    width: 40,
    opacity: 1,
  },
  inactiveIndicator: {
    width: 20,
  },
  googleButton: {
    minHeight: 40,
    gap: 8,
    borderRadius: 20,
    borderColor: '#EBEBEB',
    backgroundColor: colors.card,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  googleButtonText: {
    color: '#1E1E1E',
    fontSize: 16,
    fontWeight: '500',
  },
  error: {
    alignSelf: 'stretch',
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
