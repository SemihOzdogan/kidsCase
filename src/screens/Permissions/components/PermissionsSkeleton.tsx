import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skeleton } from '@/components/Skeleton';
import { useAppTheme } from '@/hooks/useAppTheme';
import type { ColorTokens } from '@/theme';
import { PERMISSION_SEGMENT_TABS } from '@/screens/Permissions/constants';
import type {
  PermissionsSkeletonScreenProps,
  PermissionsSkeletonTabProps,
  TabId,
} from '@/screens/Permissions/types';

function PermissionRowSkeleton({
  showDivider,
  styles,
}: {
  showDivider: boolean;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={[styles.row, showDivider && styles.rowDivider]}>
      <View style={styles.rowCopy}>
        <Skeleton width="55%" height={15} />
      </View>
      <Skeleton width={48} height={28} radius={14} />
    </View>
  );
}

function PermissionRows({
  styles,
  count = 4,
}: {
  styles: ReturnType<typeof createStyles>;
  count?: number;
}) {
  return (
    <View style={styles.group}>
      {Array.from({ length: count }, (_, index) => (
        <PermissionRowSkeleton
          key={index}
          showDivider={index < count - 1}
          styles={styles}
        />
      ))}
    </View>
  );
}

/** Tab body only — used while a tab is fetching for the first time. */
export function PermissionsTabSkeleton({ tabId }: PermissionsSkeletonTabProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isCardTab =
    tabId === 'CARD_PERMISSIONS' || tabId === 'VIRTUAL_CARD';

  return (
    <View style={styles.tabContent}>
      {isCardTab ? (
        <>
          <View style={[styles.group, styles.cardSummary]}>
            <Skeleton width={56} height={36} radius={8} />
            <View style={styles.cardSummaryCopy}>
              <Skeleton width="50%" height={14} />
              <Skeleton width="70%" height={12} />
            </View>
            <Skeleton width={64} height={22} radius={11} />
          </View>
          <Skeleton width="56%" height={14} style={styles.sectionLabel} />
          <PermissionRows styles={styles} count={3} />
          <Skeleton
            width="42%"
            height={14}
            style={[styles.sectionLabel, styles.sectionSpaced]}
          />
          <View style={styles.group}>
            <View style={styles.limitBlock}>
              <Skeleton width="40%" height={12} />
              <Skeleton height={44} radius={12} />
            </View>
          </View>
        </>
      ) : (
        <>
          <Skeleton width="48%" height={14} style={styles.sectionLabel} />
          <PermissionRows styles={styles} count={4} />
        </>
      )}
    </View>
  );
}

/** Full screen shell while the first permissions payload is loading. */
export function PermissionsSkeleton({ headerOffset }: PermissionsSkeletonScreenProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <View style={[styles.segmentWrap, { paddingTop: headerOffset + 12 }]}>
        <View style={styles.segment}>
          {PERMISSION_SEGMENT_TABS.map((tab, index) => {
            const active = index === 0;
            return (
              <View
                key={tab.id}
                style={[styles.segmentItem, active && styles.segmentItemActive]}
              >
                <Skeleton
                  width={index === 1 ? '82%' : '70%'}
                  height={12}
                  radius={6}
                />
              </View>
            );
          })}
        </View>
      </View>

      <PermissionsTabSkeleton tabId="ACCOUNT_PERMISSIONS" />

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Skeleton height={52} radius={14} />
      </SafeAreaView>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: { flex: 1 },
    segmentWrap: {
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    segment: {
      backgroundColor: colors.green,
      borderRadius: 14,
      padding: 4,
      flexDirection: 'row',
    },
    segmentItem: {
      flex: 1,
      minHeight: 36,
      borderRadius: 11,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    segmentItemActive: {
      backgroundColor: colors.white,
    },
    tabContent: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 24,
    },
    sectionLabel: {
      marginBottom: 10,
    },
    sectionSpaced: {
      marginTop: 20,
    },
    group: {
      backgroundColor: colors.white,
      borderRadius: 16,
      overflow: 'hidden',
    },
    cardSummary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
      marginBottom: 16,
    },
    cardSummaryCopy: {
      flex: 1,
      gap: 8,
    },
    row: {
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 14,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    rowCopy: {
      flex: 1,
    },
    limitBlock: {
      padding: 16,
      gap: 12,
    },
    footer: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 8,
    },
  });
}
