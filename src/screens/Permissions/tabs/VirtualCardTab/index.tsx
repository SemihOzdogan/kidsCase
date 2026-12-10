import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '@/hooks/useAppTheme';
import { CardPermissionsPanel } from '@/screens/Permissions/components/CardPermissionsPanel';
import type { PermissionsTabProps } from '@/screens/Permissions/types';
import { createStyles, createSwitchColors } from './styles';

const virtualCardThumb = require('@/assets/images/grayCard.png');

export default function VirtualCardTab(props: PermissionsTabProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const switchColors = useMemo(() => createSwitchColors(colors), [colors]);

  return (
    <CardPermissionsPanel
      {...props}
      cardThumb={virtualCardThumb}
      fallbackSectionTitle={t('content.permission.tab.VIRTUAL_CARD')}
      fallbackLimitSectionTitle={t(
        'content.permission.limitSection.VIRTUAL_CARD',
      )}
      styles={styles}
      switchColors={switchColors}
    />
  );
}
