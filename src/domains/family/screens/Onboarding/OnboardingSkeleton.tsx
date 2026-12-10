import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { ms } from '@/shared/layout';
import type { ColorTokens } from '@/shared/theme';
import type { OnboardingSkeletonProps } from './types';

export function OnboardingSkeleton({ headerOffset }: OnboardingSkeletonProps) {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(
    () => createStyles(width, colors),
    [width, colors],
  );

  return (
    <View style={styles.root}>
      <View style={[styles.content, { paddingTop: headerOffset + 8 }]}>
        <View style={styles.heroCard}>
          <Skeleton
            width="70%"
            height={ms(210, 0.4, width)}
            radius={16}
            style={styles.heroArt}
          />
          <View style={styles.segmentRow}>
            <Skeleton height={ms(40, 0.35, width)} radius={999} style={styles.pill} />
            <Skeleton height={ms(40, 0.35, width)} radius={999} style={styles.pill} />
          </View>
          <Skeleton width="64%" height={18} style={styles.title} />
          <Skeleton width="92%" height={12} />
          <Skeleton width="80%" height={12} style={styles.descLine} />
        </View>

        <Skeleton width={88} height={13} style={styles.sectionLabel} />

        <View style={styles.emptyCard}>
          <Skeleton width={96} height={96} radius={48} />
          <Skeleton width="56%" height={16} style={styles.emptyTitle} />
          <Skeleton width="84%" height={12} />
          <Skeleton width="70%" height={12} style={styles.descLine} />
        </View>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Skeleton height={52} radius={14} />
      </SafeAreaView>
    </View>
  );
}

function createStyles(windowWidth: number, colors: ColorTokens) {
  const pad = ms(16, 0.5, windowWidth);

  return StyleSheet.create({
    root: { flex: 1 },
    content: {
      flex: 1,
      paddingHorizontal: pad,
    },
    heroCard: {
      backgroundColor: colors.white,
      borderRadius: 24,
      paddingHorizontal: 12,
      paddingTop: 20,
      paddingBottom: 24,
      marginBottom: 18,
      alignItems: 'center',
    },
    heroArt: {
      marginBottom: 18,
      alignSelf: 'center',
    },
    segmentRow: {
      alignSelf: 'stretch',
      flexDirection: 'row',
      gap: 10,
      marginBottom: 20,
    },
    pill: {
      flex: 1,
    },
    title: {
      alignSelf: 'stretch',
      marginBottom: 10,
    },
    descLine: {
      marginTop: 8,
      alignSelf: 'stretch',
    },
    sectionLabel: {
      marginBottom: 12,
    },
    emptyCard: {
      backgroundColor: colors.white,
      borderRadius: 20,
      paddingVertical: 28,
      paddingHorizontal: 20,
      alignItems: 'center',
      gap: 8,
    },
    emptyTitle: {
      marginTop: 12,
    },
    footer: {
      paddingHorizontal: pad,
      paddingTop: 8,
      paddingBottom: 8,
    },
  });
}
