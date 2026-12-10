import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '@/hooks/useAppTheme';
import { CardPermissionsPanel } from '@/screens/Permissions/components/CardPermissionsPanel';
import type { PermissionsTabProps } from '@/screens/Permissions/types';
import { createStyles, createSwitchColors } from './styles';

const physicalCardThumb = require('@/assets/images/greenCard.png');

export default function PhysicalCardTab(props: PermissionsTabProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const switchColors = useMemo(() => createSwitchColors(colors), [colors]);

  return (
    <CardPermissionsPanel
      {...props}
      cardThumb={physicalCardThumb}
      fallbackSectionTitle={t('content.permission.tab.CARD_PERMISSIONS')}
      fallbackLimitSectionTitle={t(
        'content.permission.limitSection.CARD_PERMISSIONS',
      )}
      styles={styles}
      switchColors={switchColors}
    />
  );
}
