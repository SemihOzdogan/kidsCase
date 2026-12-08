import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { ErrorState } from '../../components/ErrorState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useChildrenStoreVersion } from '../../hooks/useChildrenStoreVersion';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import {
  canAddMoreChildren,
  getOnboarding,
  getRegisteredChildren,
  type RegisteredChild,
} from '../../services';
import { colors } from '../../theme';
import { styles } from './styles';

const emptyFamilyAvatarArt = require('../../assets/images/emptyFamilyAvatar.png');
const waitingApproveArt = require('../../assets/images/waitingApprove.png');

const PENDING_STATUS = 'PENDING_APPROVAL';

type Props = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;

export function FamilyList({ navigation }: Props) {
  const storeVersion = useChildrenStoreVersion();
  const [pendingChild, setPendingChild] = useState<RegisteredChild | null>(
    null,
  );
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [children, canAddMore, onboarding] = await Promise.all([
      getRegisteredChildren(),
      canAddMoreChildren(),
      getOnboarding(),
    ]);
    return { children, canAddMore, onboarding };
  }, [storeVersion]);
  useRefreshOnFocus(reload);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <ScreenHeader title="Kliq Ailem" onBack={() => navigation.goBack()} />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  const { children, canAddMore, onboarding } = data;

  function onPressChild(item: RegisteredChild) {
    if (item.status === PENDING_STATUS) {
      setPendingChild(item);
      return;
    }
    navigation.navigate('ChildDetail', {
      childId: item.id,
      childName: item.fullName,
    });
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Kliq Ailem" onBack={() => navigation.goBack()} />
      <FlatList
        style={styles.listView}
        data={children}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          children.length > 0 ? (
            <Text style={styles.sectionLabel}>Kliq Ailem</Text>
          ) : (
            <View />
          )
        }
        ListEmptyComponent={
          <View style={styles.empty}>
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
        }
        renderItem={({ item }) => {
          const isPending = item.status === PENDING_STATUS;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                isPending
                  ? `${item.fullName}, Onay Bekliyor`
                  : item.fullName
              }
              onPress={() => onPressChild(item)}
              style={styles.card}
            >
              <Avatar
                name={item.fullName}
                uri={item.avatarUrl}
                isMember={!isPending}
                online={!isPending && item.status === 'ACTIVE'}
              />
              <View style={styles.cardCopy}>
                <View style={styles.nameRow}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.fullName}
                  </Text>
                  {isPending ? (
                    <View style={styles.pendingBadge}>
                      <Text style={styles.pendingBadgeText}>Onay Bekliyor</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.balance}>
                  {formatBalance(item.account.balance)}
                </Text>
              </View>
              <Icon name="chevron-right" size={22} color={colors.muted} />
            </Pressable>
          );
        }}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={onboarding.ctaText}
          disabled={!canAddMore}
          onPress={() => navigation.push('AddChild')}
        />
      </SafeAreaView>

      <AppModal
        visible={pendingChild != null}
        illustration={waitingApproveArt}
        title="Bilgilendirme"
        message="Üyelik süreci aktifleştirildiğinde detayları görebilirsin."
        primaryLabel="Tamam"
        onPrimary={() => setPendingChild(null)}
        secondaryLabel="Hatırlatma Gönder"
        secondaryVariant="outline"
        onSecondary={() => setPendingChild(null)}
        onRequestClose={() => setPendingChild(null)}
      />
    </View>
  );
}
