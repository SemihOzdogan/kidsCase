import React, { useMemo, useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StatusBar,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppModal } from '@/shared/components/AppModal';
import { Text } from '@/shared/components/AppText';
import { ErrorState } from '@/shared/components/ErrorState';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getOnboarding } from '@/shared/services';
import { useChildrenStore } from '@/shared/store';
import type { ColorTokens } from '@/shared/theme';
import { OnboardingSkeleton } from './OnboardingSkeleton';
import { createStyles } from './styles';
import type { OnboardingScreenProps, TabKey } from './types';

const journeyArt = require('@/shared/assets/images/motivationJourney.png');
const journeySecureArt = require('@/shared/assets/images/motivationJourney1.png');
const emptyFamilyAvatarArt = require('@/shared/assets/images/emptyFamilyAvatar.png');
const multiPersonIcon = require('@/shared/assets/icons/multiPerson.png');
const secureIcon = require('@/shared/assets/icons/secure.png');

export function Onboarding({ navigation }: OnboardingScreenProps) {
  const { t, i18n } = useTranslation();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(width, colors), [width, colors]);
  const [tab, setTab] = useState<TabKey>('family');
  const [addChoiceOpen, setAddChoiceOpen] = useState(false);
  const hasRemovedMembers = useChildrenStore(s => s.removedChildIds.length > 0);
  const {
    data: onboarding,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getOnboarding(), [i18n.language]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;

  function onPressAddMember() {
    if (hasRemovedMembers) {
      setAddChoiceOpen(true);
      return;
    }
    navigation.push('AddChild');
  }

  if (loading || error || !onboarding) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={{ flex: 1 }}>
          {loading ? (
            <OnboardingSkeleton headerOffset={headerOffset} />
          ) : (
            <View style={{ paddingTop: headerOffset, flex: 1 }}>
              <ErrorState error={error} onRetry={reload} />
            </View>
          )}
        </View>
        <ScreenHeader
          title={t('family.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const content =
    onboarding.tabs.find(item => item.id === tab) ?? onboarding.tabs[0];

  if (!content) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <OnboardingSkeleton headerOffset={headerOffset} />
        <ScreenHeader
          title={t('family.title')}
          onBack={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
              return;
            }
            navigation.navigate('MainTabs', { screen: 'Home' });
          }}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.scrollShell}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: headerOffset + 8 },
          ]}
          showsVerticalScrollIndicator={false}
          scrollIndicatorInsets={{ top: headerOffset }}
          overScrollMode="never"
        >
          <View style={styles.heroCard}>
            <Image
              source={tab === 'shield' ? journeySecureArt : journeyArt}
              style={styles.heroArt}
              resizeMode="contain"
            />

            <View style={styles.segmentRow}>
              <SegmentPill
                active={tab === 'family'}
                onPress={() => setTab('family')}
                icon={multiPersonIcon}
                styles={styles}
                colors={colors}
              />
              <SegmentPill
                active={tab === 'shield'}
                onPress={() => setTab('shield')}
                icon={secureIcon}
                styles={styles}
                colors={colors}
              />
            </View>

            <Text
              style={styles.title}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {content.title}
            </Text>
            <Text style={styles.description}>{content.description}</Text>
          </View>

          <Text style={styles.sectionLabel}>{t('family.title')}</Text>

          <View style={styles.emptyCard}>
            <Image
              source={emptyFamilyAvatarArt}
              style={styles.emptyArt}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>
              {onboarding.emptyState?.title ?? ''}
            </Text>
            <Text style={styles.emptyCopy}>
              {onboarding.emptyState?.description ?? ''}
            </Text>
          </View>
        </ScrollView>
      </View>

      <ScreenHeader
        title={t('family.title')}
        onBack={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
            return;
          }
          navigation.navigate('MainTabs', { screen: 'Home' });
        }}
        {...OVERLAY_HEADER_PROPS}
      />

      <SafeAreaView edges={['bottom']} style={styles.footerBar}>
        <PrimaryButton
          label={onboarding.ctaText}
          onPress={onPressAddMember}
        />
      </SafeAreaView>

      <AppModal
        visible={addChoiceOpen}
        title={t('family.addChoiceTitle')}
        message={t('family.addChoiceMessage')}
        primaryLabel={t('family.addNewMember')}
        onPrimary={() => {
          setAddChoiceOpen(false);
          navigation.push('AddChild');
        }}
        secondaryLabel={t('family.addRemovedMembers')}
        secondaryVariant="outline"
        onSecondary={() => {
          setAddChoiceOpen(false);
          navigation.push('RemovedMembers');
        }}
        onRequestClose={() => setAddChoiceOpen(false)}
      />
    </View>
  );
}

function SegmentPill({
  active,
  onPress,
  icon,
  styles,
  colors,
}: {
  active: boolean;
  onPress: () => void;
  icon: ImageSourcePropType;
  styles: ReturnType<typeof createStyles>;
  colors: ColorTokens;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[
        styles.segmentPill,
        active ? styles.segmentPillActive : styles.segmentPillIdle,
      ]}
    >
      <Image
        source={icon}
        style={styles.segmentIcon}
        resizeMode="contain"
        tintColor={active ? colors.onInk : colors.textPrimary}
      />
    </Pressable>
  );
}
