import React, { useMemo, useState } from 'react';
import { Image, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { getNameInitials } from '../../utils/initials';
import { Text } from '../AppText';
import { createAvatarSizeStyles, createStyles } from './styles';

const onlineIcon = require('../../assets/icons/online.png');
const unknownIcon = require('../../assets/icons/unknown.png');

type Props = {
  name: string;
  uri?: string | null;
  size?: number;
  online?: boolean;
  showBadge?: boolean;
  isMember?: boolean;
};

export function Avatar({
  name,
  uri,
  size = 48,
  online = false,
  showBadge = false,
  isMember = true,
}: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [imageFailed, setImageFailed] = useState(false);
  const initials = getNameInitials(name);
  const sizeStyles = createAvatarSizeStyles(size);
  const showImage = isMember && Boolean(uri) && !imageFailed;
  const showOnlineBadge = isMember && (showBadge || online);
  const showPlaceholder = !isMember;

  return (
    <View style={sizeStyles.root}>
      <View
        style={[
          styles.circle,
          sizeStyles.circle,
          showPlaceholder && styles.placeholderCircle,
        ]}
      >
        {showPlaceholder ? (
          <Image
            source={unknownIcon}
            style={sizeStyles.image}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        ) : showImage ? (
          <Image
            source={{ uri: uri as string }}
            style={sizeStyles.image}
            onError={() => setImageFailed(true)}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <Text style={[styles.initials, sizeStyles.initials]}>{initials}</Text>
        )}
      </View>
      {showOnlineBadge ? (
        <View style={[styles.badge, sizeStyles.badge]}>
          <Image
            source={onlineIcon}
            style={sizeStyles.badgeIcon}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
        </View>
      ) : null}
    </View>
  );
}
