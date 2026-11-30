import { CameraIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { PillInput } from '@/modules/expenses/components/split-rows';
import { colors, radii } from '@/theme';
import {
  type AdvancedDetailsForm,
  type AdvancedExpenseType,
  emptyAdvancedDetails,
} from './expense-payload';

const TYPE_OPTIONS = [
  [
    'stay',
    'groups.expense.advancedTypeStay',
    'groups.expense.advancedTypeStayDescription',
  ],
  [
    'food',
    'groups.expense.advancedTypeFood',
    'groups.expense.advancedTypeFoodDescription',
  ],
  [
    'transport',
    'groups.expense.advancedTypeTransport',
    'groups.expense.advancedTypeTransportDescription',
  ],
  [
    'activity',
    'groups.expense.advancedTypeActivity',
    'groups.expense.advancedTypeActivityDescription',
  ],
  [
    'purchase',
    'groups.expense.advancedTypePurchase',
    'groups.expense.advancedTypePurchaseDescription',
  ],
  [
    'other',
    'groups.expense.advancedTypeOther',
    'groups.expense.advancedTypeOtherDescription',
  ],
] as const satisfies readonly (readonly [
  AdvancedExpenseType,
  MessageKey,
  MessageKey,
])[];

const TEXT_FIELDS = [
  ['placeName', 'groups.expense.placeName', undefined, {}],
  [
    'address',
    'groups.expense.address',
    'groups.expense.addressPlaceholder',
    {},
  ],
  [
    'mapUrl',
    'groups.expense.mapLocation',
    'groups.expense.mapUrlPlaceholder',
    { autoCapitalize: 'none', keyboardType: 'url' },
  ],
  [
    'contactName',
    'groups.expense.contact',
    'groups.expense.contactPlaceholder',
    {},
  ],
  ['phone', 'groups.expense.phone', undefined, { keyboardType: 'phone-pad' }],
  [
    'email',
    'groups.expense.email',
    'groups.expense.emailPlaceholder',
    { keyboardType: 'email-address', autoCapitalize: 'none' },
  ],
  [
    'bookingCode',
    'groups.expense.reservationCode',
    'groups.expense.reservationCodePlaceholder',
    {},
  ],
  [
    'reservationTime',
    'groups.expense.dateOrTime',
    'groups.expense.dateOrTimePlaceholder',
    {},
  ],
  [
    'websiteUrl',
    'groups.expense.externalLink',
    'groups.expense.externalLinkPlaceholder',
    { autoCapitalize: 'none', keyboardType: 'url' },
  ],
] as const;

export const advancedTypeLabel = (type: AdvancedExpenseType): MessageKey =>
  TYPE_OPTIONS.find((option) => option[0] === type)?.[1] ??
  'groups.expense.advancedTypeOther';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: AdvancedDetailsForm;
  onChange: (value: AdvancedDetailsForm) => void;
  hasAttachment: boolean;
  onChooseAttachment: () => void;
};

export function AdvancedDetailsDrawer({
  open,
  onOpenChange,
  value,
  onChange,
  hasAttachment,
  onChooseAttachment,
}: Props) {
  const { t } = useI18n();
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent style={styles.content}>
        <DrawerHeader>
          <DrawerTitle>{t('groups.expense.placeDetailsTitle')}</DrawerTitle>
          <DrawerDescription>
            {t('groups.expense.advancedDetailsDescription')}
          </DrawerDescription>
        </DrawerHeader>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.sectionTitle}>
            {t('groups.expense.advancedDetailsTypeTitle')}
          </Text>
          <View style={styles.typeGrid}>
            {TYPE_OPTIONS.map(([type, label, description]) => {
              const active = value.type === type;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => onChange({ ...value, type })}
                  style={[styles.typeCard, active && styles.typeCardActive]}
                >
                  <Text style={styles.typeLabel}>{t(label)}</Text>
                  <Text style={styles.typeDescription}>{t(description)}</Text>
                </Pressable>
              );
            })}
          </View>
          {TEXT_FIELDS.map(([field, label, placeholder, inputProps]) => (
            <View key={field} style={styles.field}>
              <Text style={styles.sectionTitle}>{t(label)}</Text>
              <PillInput
                value={value[field]}
                onChangeText={(text) => onChange({ ...value, [field]: text })}
                placeholder={placeholder ? t(placeholder) : undefined}
                style={styles.input}
                {...inputProps}
              />
            </View>
          ))}
          <View style={styles.field}>
            <Text style={styles.sectionTitle}>{t('groups.expense.image')}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={onChooseAttachment}
              style={styles.attachment}
            >
              <View style={styles.attachmentIcon}>
                <HugeiconsIcon icon={CameraIcon} size={24} color="#F43F5E" />
              </View>
              <Text style={styles.attachmentText}>
                {hasAttachment
                  ? t('groups.expense.changeImage')
                  : t('groups.expense.attachImage')}
              </Text>
            </Pressable>
          </View>
          <View style={styles.field}>
            <Text style={styles.sectionTitle}>{t('groups.expense.notes')}</Text>
            <PillInput
              multiline
              value={value.notes}
              onChangeText={(notes) => onChange({ ...value, notes })}
              placeholder={t('groups.expense.notesPlaceholder')}
              style={styles.notes}
            />
          </View>
        </ScrollView>
        <DrawerFooter style={styles.footer}>
          <Button
            variant="outline"
            style={styles.footerButton}
            onPress={() => onChange(emptyAdvancedDetails)}
          >
            <Text style={styles.outlineText}>
              {t('groups.expense.clearAdvancedDetails')}
            </Text>
          </Button>
          <Button
            style={styles.footerButton}
            onPress={() => onOpenChange(false)}
          >
            <Text style={styles.primaryText}>
              {t('groups.expense.saveAdvancedDetails')}
            </Text>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  content: { maxHeight: '90%' },
  body: { gap: 20, paddingBottom: 8 },
  sectionTitle: { color: '#111827', fontSize: 14, fontWeight: '500' },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: -8 },
  typeCard: {
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flexBasis: '48%',
    flexGrow: 1,
    padding: 12,
  },
  typeCardActive: { backgroundColor: '#FFF1F2', borderColor: '#F43F5E' },
  typeLabel: { color: '#111827', fontSize: 14, fontWeight: '600' },
  typeDescription: { color: '#6B7280', fontSize: 12, marginTop: 4 },
  field: { gap: 8 },
  input: { height: 48 },
  notes: {
    borderRadius: radii['2xl'],
    height: 112,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  attachment: {
    alignItems: 'center',
    borderColor: '#D1D5DB',
    borderRadius: radii['3xl'],
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  attachmentIcon: {
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    borderRadius: radii['2xl'],
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  attachmentText: {
    color: '#111827',
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  footer: { flexDirection: 'row', gap: 12 },
  footerButton: { flex: 1 },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
