import React from 'react';
import { FlatList, Image, Pressable, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getNotifications } from '../../services';
import { colors } from '../../theme';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Notifications'>;

export function Notifications({ navigation }: Props) {
  const {
    data: items,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getNotifications(), []);

  if (loading || error || !items) {
    return (
      <View style={styles.page}>
        <NotificationsHeader onBack={() => navigation.goBack()} />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={styles.body}>
        <NotificationsHeader onBack={() => navigation.goBack()} />
        {items.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              Yeni bildiriminiz bulunmamaktadır
            </Text>
          </View>
        ) : (
          <FlatList
            style={styles.list}
            data={items}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.bodyText}>{item.body}</Text>
                {item.formattedDate ? (
                  <Text style={styles.time}>{item.formattedDate}</Text>
                ) : null}
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
}

function NotificationsHeader({ onBack }: { onBack: () => void }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Geri"
          hitSlop={12}
          onPress={onBack}
          style={styles.backButton}
        >
          <Image
            source={require('../../assets/icons/back.png')}
            style={styles.backIcon}
            resizeMode="contain"
            tintColor={colors.white}
          />
        </Pressable>
        <Text style={styles.heading}>Bildirimler</Text>
        <View style={styles.headerSide} />
      </View>
    </SafeAreaView>
  );
}
