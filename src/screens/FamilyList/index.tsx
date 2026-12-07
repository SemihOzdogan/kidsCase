import React from 'react';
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
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import {
  canAddMoreChildren,
  getOnboarding,
  getRegisteredChildren,
} from '../../services';
import { styles } from './styles';

const emptyFamilyAvatarArt = require('../../assets/images/emptyFamilyAvatar.png');

type Props = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;

export function FamilyList({ navigation }: Props) {
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [children, canAddMore, onboarding] = await Promise.all([
      getRegisteredChildren(),
      canAddMoreChildren(),
      getOnboarding(),
    ]);
    return { children, canAddMore, onboarding };
  }, []);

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

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Kliq Ailem" onBack={() => navigation.goBack()} />
      <FlatList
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
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('ChildDetail', { childId: item.id })
            }
            style={styles.card}
          >
            <Avatar name={item.fullName} showBadge />
            <View style={styles.cardCopy}>
              <Text style={styles.name}>{item.fullName}</Text>
              <Text style={styles.balance}>
                {formatBalance(item.account.balance)}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={onboarding.ctaText}
          disabled={!canAddMore}
          onPress={() => navigation.navigate('AddChild')}
        />
      </SafeAreaView>
    </View>
  );
}
