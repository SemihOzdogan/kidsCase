import React from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { ErrorState } from '../../components/ErrorState';
import { Icon } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getChildById, getChildDetailMeta } from '../../services';
import { colors } from '../../theme';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'ChildDetail'>;

export function ChildDetail({ navigation, route }: Props) {
  const childId = route.params.childId;
  const headerTitle = route.params.childName ?? '';
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [child, meta] = await Promise.all([
      getChildById(childId),
      getChildDetailMeta(),
    ]);
    return { child, meta };
  }, [childId]);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title={headerTitle}
          onBack={() => navigation.goBack()}
        />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  const { child, meta } = data;
  const title = child?.fullName ?? headerTitle;

  if (!child) {
    return (
      <View style={styles.page}>
        <ScreenHeader title={title} onBack={() => navigation.goBack()} />
        <Text style={styles.missing}>Çocuk bulunamadı.</Text>
      </View>
    );
  }

  const iban = child.account.iban.replace(/(.{4})/g, '$1 ').trim();
  const accountActions = meta.accountActions;

  function onAction(key: string) {
    if (key === 'transactions') {
      navigation.navigate('ChildTransactions', { childId });
      return;
    }
    if (key === 'permissions') {
      navigation.navigate('Permissions', { childId });
    }
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title={title} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summaryCard}>
          <Avatar
            name={child.fullName}
            uri={child.avatarUrl}
            size={56}
            isMember={child.status === 'ACTIVE'}
            online={child.status === 'ACTIVE'}
          />
          <View style={styles.summaryCopy}>
            <Text style={styles.iban}>{iban}</Text>
            <Text style={styles.balance}>
              Bakiye: {formatBalance(child.account.balance)}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>Hesap ve Kart Ayarları</Text>
        <View style={styles.group}>
          {accountActions.map((action, index) => (
            <Pressable
              key={action.key}
              accessibilityRole="button"
              onPress={() => onAction(action.key)}
              style={[
                styles.row,
                index < accountActions.length - 1 && styles.rowDivider,
              ]}
            >
              <Text style={styles.rowLabel}>{action.label}</Text>
              <Icon name="chevron-right" size={22} color={colors.muted} />
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>Finansal Ayarlar</Text>
        <View style={styles.group}>
          {meta.financialActions.map(action => (
            <Pressable
              key={action.key}
              accessibilityRole="button"
              style={styles.row}
            >
              <Text style={styles.rowLabel}>{action.label}</Text>
              <Icon name="chevron-right" size={22} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label="Hesabı Kapat"
          variant="dangerOutline"
          onPress={() => undefined}
        />
      </SafeAreaView>
    </View>
  );
}
