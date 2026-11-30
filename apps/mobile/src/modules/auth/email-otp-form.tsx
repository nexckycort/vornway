import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

export function EmailOtpForm({
  onSignedIn,
  onError,
}: {
  onSignedIn: () => void;
  onError: (message: string | null) => void;
}) {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  function getEmail() {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      onError(t('login.otp.emailRequired'));
      return null;
    }

    return normalizedEmail;
  }

  async function handleSendOtp() {
    const normalizedEmail = getEmail();
    if (!normalizedEmail) return;

    onError(null);
    setIsLoading(true);

    try {
      const result = await authClient.emailOtp.sendVerificationOtp({
        email: normalizedEmail,
        type: 'sign-in',
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      setOtpSent(true);
    } catch (sendOtpError) {
      console.error('Error sending email OTP:', sendOtpError);
      onError(t('login.otp.sendFailed'));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOtpSignIn() {
    const normalizedEmail = getEmail();
    const normalizedOtp = otp.trim();

    if (!normalizedEmail) return;
    if (!normalizedOtp) {
      onError(t('login.otp.codeRequired'));
      return;
    }

    onError(null);
    setIsLoading(true);

    try {
      const result = await authClient.signIn.emailOtp({
        email: normalizedEmail,
        otp: normalizedOtp,
        name: normalizedEmail.split('@')[0] || 'Vornway Dev',
      });

      if (result.error) {
        throw new Error(result.error.message);
      }

      onSignedIn();
    } catch (signInError) {
      console.error('Error signing in with email OTP:', signInError);
      onError(t('login.otp.invalidCode'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {t(__DEV__ ? 'login.otp.devAccess' : 'login.otp.emailAccess')}
      </Text>
      <Input
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder={t('login.otp.emailPlaceholder')}
        style={styles.input}
        value={email}
      />
      {otpSent ? (
        <>
          <Input
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="number-pad"
            onChangeText={setOtp}
            placeholder={t('login.otp.codePlaceholder')}
            style={styles.input}
            value={otp}
          />
          <View style={styles.actions}>
            <Button
              disabled={isLoading}
              onPress={() => void handleOtpSignIn()}
              style={styles.action}
            >
              {isLoading ? <Spinner color={colors.primaryForeground} /> : null}
              <Text style={styles.primaryText}>
                {isLoading ? t('login.otp.verifying') : t('login.otp.signIn')}
              </Text>
            </Button>
            <Button
              disabled={isLoading}
              onPress={() => void handleSendOtp()}
              variant="ghost"
              style={[styles.action, styles.secondary]}
            >
              <Text style={styles.primaryText}>{t('login.otp.resend')}</Text>
            </Button>
          </View>
        </>
      ) : (
        <Button disabled={isLoading} onPress={() => void handleSendOtp()}>
          {isLoading ? <Spinner color={colors.primaryForeground} /> : null}
          <Text style={styles.primaryText}>
            {isLoading ? t('login.otp.sending') : t('login.otp.sendCode')}
          </Text>
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { color: '#D6D6D6', fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: colors.card,
    borderColor: '#EBEBEB',
    color: '#1E1E1E',
    fontSize: 14,
  },
  actions: { flexDirection: 'row', gap: 8 },
  action: { flex: 1 },
  secondary: { borderColor: 'rgba(255, 255, 255, 0.8)' },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
});
