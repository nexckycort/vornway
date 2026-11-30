import {
  Pressable,
  type PressableProps,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { colors, radii } from '@/theme';

type ButtonVariant =
  | 'default'
  | 'outline'
  | 'secondary'
  | 'ghost'
  | 'destructive'
  | 'link';

type ButtonSize =
  | 'default'
  | 'xs'
  | 'sm'
  | 'lg'
  | 'icon'
  | 'icon-xs'
  | 'icon-sm'
  | 'icon-lg';

type ButtonProps = PressableProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

function buttonVariants({
  variant = 'default',
  size = 'default',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
} = {}): StyleProp<ViewStyle> {
  return [styles.button, variantStyles[variant], sizeStyles[size]];
}

function Button({
  variant = 'default',
  size = 'default',
  style,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={(state: PressableStateCallbackType) => [
        buttonVariants({ variant, size }),
        typeof style === 'function' ? style(state) : style,
        state.pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    flexShrink: 0,
    gap: 6,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 16,
  },
  default: { backgroundColor: colors.primary },
  outline: { backgroundColor: colors.card, borderColor: colors.input },
  secondary: { backgroundColor: colors.secondary },
  ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
  destructive: { backgroundColor: 'rgba(231, 0, 11, 0.1)' },
  link: { backgroundColor: 'transparent', borderColor: 'transparent' },
  sizeDefault: { minHeight: 44 },
  sizeXs: { minHeight: 24, paddingHorizontal: 10 },
  sizeSm: { minHeight: 40, paddingHorizontal: 12 },
  sizeLg: { minHeight: 48, paddingHorizontal: 20 },
  sizeIcon: { height: 44, paddingHorizontal: 0, width: 44 },
  sizeIconXs: { height: 24, paddingHorizontal: 0, width: 24 },
  sizeIconSm: { height: 40, paddingHorizontal: 0, width: 40 },
  sizeIconLg: { height: 48, paddingHorizontal: 0, width: 48 },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.5 },
});

const variantStyles = {
  default: styles.default,
  outline: styles.outline,
  secondary: styles.secondary,
  ghost: styles.ghost,
  destructive: styles.destructive,
  link: styles.link,
} satisfies Record<ButtonVariant, ViewStyle>;

const sizeStyles = {
  default: styles.sizeDefault,
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  lg: styles.sizeLg,
  icon: styles.sizeIcon,
  'icon-xs': styles.sizeIconXs,
  'icon-sm': styles.sizeIconSm,
  'icon-lg': styles.sizeIconLg,
} satisfies Record<ButtonSize, ViewStyle>;

export { Button, buttonVariants };
