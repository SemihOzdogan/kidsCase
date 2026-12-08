import React, { useMemo } from 'react';
import { useAppTheme } from '../../../../hooks/useAppTheme';
import { CardPermissionsPanel } from '../../components/CardPermissionsPanel';
import type { PermissionsTabProps } from '../../types';
import { createStyles, createSwitchColors } from './styles';

const virtualCardThumb = require('../../../../assets/images/grayCard.png');

export default function VirtualCardTab(props: PermissionsTabProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const switchColors = useMemo(() => createSwitchColors(colors), [colors]);

  return (
    <CardPermissionsPanel
      {...props}
      cardThumb={virtualCardThumb}
      fallbackSectionTitle="Sanal Kart Kullanım İşlem Yetkileri"
      fallbackLimitSectionTitle="Sanal Kart Harcama Limiti"
      styles={styles}
      switchColors={switchColors}
    />
  );
}
