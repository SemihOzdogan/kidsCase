import React from 'react';
import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import notificationsMock from '../../mock-data/notifications.json';
import { Text } from '../../components/AppText';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Notifications'>;

type NotificationItem = {
  id: string;
  title: string;
  body: string;
  formattedDate?: string;
};

export function Notifications(_props: Props) {
  const items = notificationsMock.notifications as NotificationItem[];

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.page}>
      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Yeni bildiriminiz bulunmamaktadır
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.body}>{item.body}</Text>
              {item.formattedDate ? (
                <Text style={styles.time}>{item.formattedDate}</Text>
              ) : null}
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
