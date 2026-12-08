import React, { useMemo } from 'react';
import { useAppTheme } from '../../../../hooks/useAppTheme';
import { CardPermissionsPanel } from '../../components/CardPermissionsPanel';
import type { PermissionsTabProps } from '../../types';
import { createStyles, createSwitchColors } from './styles';

const physicalCardThumb = require('../../../../assets/images/greenCard.png');

export default function PhysicalCardTab(props: PermissionsTabProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const switchColors = useMemo(() => createSwitchColors(colors), [colors]);

  return (
    <CardPermissionsPanel
      {...props}
      cardThumb={physicalCardThumb}
      fallbackSectionTitle="Kliq Kart Kullanım İşlem Yetkileri"
      fallbackLimitSectionTitle="Kart Harcama Limiti"
      styles={styles}
      switchColors={switchColors}
    />
  );
}
