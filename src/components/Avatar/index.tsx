import React, { useState } from 'react';
import { Image, View } from 'react-native';
import { getNameInitials } from '../../utils/initials';
import { Text } from '../AppText';
import { Icon } from '../Icon';
import { createAvatarSizeStyles, styles } from './styles';

const onlineIcon = require('../../assets/icons/online.png');

type Props = {
  name: string;
  uri?: string | null;
  size?: number;
  /** Green online badge (active member). */
  online?: boolean;
  showBadge?: boolean;
  /**
   * Member: photo or initials.
   * Non-member (pending): gray silhouette placeholder.
   */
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
          <Icon
            name="person"
            size={Math.round(size * 0.52)}
            color="#9AA0AE"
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
