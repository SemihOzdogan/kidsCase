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
import {
  canAddMoreChildren,
  getRegisteredChildren,
} from '../../mock-data/family';
import { formatBalance } from '../../../transactions';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

const emptyFamilyAvatarArt = require('../../assets/images/emptyFamilyAvatar.png');

type Props = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;

export function FamilyList({ navigation }: Props) {
  const children = getRegisteredChildren();
  const canAddMore = canAddMoreChildren();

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
            <Text style={styles.emptyTitle}>Henüz Aile Üyesi Eklemedin</Text>
            <Text style={styles.emptyCopy}>
              Velisi/vasisi olduğun 18 yaşından küçük Kliq Ailem üyeleri burada
              listelenecek.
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
          label="Kliq Aileme Ekle"
          disabled={!canAddMore}
          onPress={() => navigation.navigate('AddChild')}
        />
      </SafeAreaView>
    </View>
  );
}
