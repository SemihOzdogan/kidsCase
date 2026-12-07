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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getOnboarding } from '../../services';
import { colors } from '../../theme';
import { createStyles } from './styles';

const HEADER_BAR_HEIGHT = 52;

type Props = NativeStackScreenProps<KidsStackParamList, 'Onboarding'>;
type TabKey = 'family' | 'shield';

const journeyArt = require('../../assets/images/motivationJourney.png');
const journeySecureArt = require('../../assets/images/motivationJourney1.png');
const emptyFamilyAvatarArt = require('../../assets/images/emptyFamilyAvatar.png');
const multiPersonIcon = require('../../assets/icons/multiPerson.png');
const secureIcon = require('../../assets/icons/secure.png');

export function Onboarding({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(width), [width]);
  const [tab, setTab] = useState<TabKey>('family');
  const {
    data: onboarding,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getOnboarding(), []);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;

  if (loading || error || !onboarding) {
    return (
      <View style={styles.page}>
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  const content =
    onboarding.tabs.find(item => item.id === tab) ?? onboarding.tabs[0];

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />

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
              />
              <SegmentPill
                active={tab === 'shield'}
                onPress={() => setTab('shield')}
                icon={secureIcon}
                styles={styles}
              />
            </View>

            <Text style={styles.title}>{content.title}</Text>
            <Text style={styles.description}>{content.description}</Text>
          </View>

          <Text style={styles.sectionLabel}>Kliq Ailem</Text>

          <View style={styles.emptyCard}>
            <Image
              source={emptyFamilyAvatarArt}
              style={styles.emptyArt}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>
              {onboarding.emptyState.title}
            </Text>
            <Text style={styles.emptyCopy}>
              {onboarding.emptyState.description}
            </Text>
          </View>
        </ScrollView>
      </View>

      <ScreenHeader
        title="Kliq Ailem"
        onBack={() => navigation.goBack()}
        overlay
        frostColor="#F4F5F8"
        frostOpacity={0.9}
      />

      <SafeAreaView edges={['bottom']} style={styles.footerBar}>
        <PrimaryButton
          label={onboarding.ctaText}
          onPress={() => navigation.navigate('AddChild')}
        />
      </SafeAreaView>
    </View>
  );
}

function SegmentPill({
  active,
  onPress,
  icon,
  styles,
}: {
  active: boolean;
  onPress: () => void;
  icon: ImageSourcePropType;
  styles: ReturnType<typeof createStyles>;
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
        tintColor={active ? colors.white : colors.ink}
      />
    </Pressable>
  );
}
