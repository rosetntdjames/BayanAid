import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { AlgoMST } from '@/components/icons/algo/AlgoMST';
import { AlgoKnapsack } from '@/components/icons/algo/AlgoKnapsack';
import { AlgoScheduler } from '@/components/icons/algo/AlgoScheduler';
import { AlgoRoute } from '@/components/icons/algo/AlgoRoute';
import { useOperationStore } from '@/stores/useOperationStore';

interface Props {
  onPressMST: () => void;
  onPressKnapsack: () => void;
  onPressScheduler: () => void;
  onPressRoute: () => void;
}

export function AlgorithmGrid({
  onPressMST,
  onPressKnapsack,
  onPressScheduler,
  onPressRoute,
}: Props) {
  const { mstResult, knapsackResult, scheduleResult, routeResult } = useOperationStore();

  const getStatusColor = (hasResult: boolean) => (hasResult ? Colors.success : Colors.muted);

  return (
    <View style={styles.grid}>
      <TouchableOpacity style={styles.gridItem} onPress={onPressMST} activeOpacity={0.7}>
        <AlgoMST size={32} color={getStatusColor(!!mstResult)} />
        <UIText size={12} weight="medium" style={styles.label}>
          MST Network
        </UIText>
      </TouchableOpacity>

      <TouchableOpacity style={styles.gridItem} onPress={onPressKnapsack} activeOpacity={0.7}>
        <AlgoKnapsack size={32} color={getStatusColor(!!knapsackResult)} />
        <UIText size={12} weight="medium" style={styles.label}>
          Supply Alloc
        </UIText>
      </TouchableOpacity>

      <TouchableOpacity style={styles.gridItem} onPress={onPressScheduler} activeOpacity={0.7}>
        <AlgoScheduler size={32} color={getStatusColor(!!scheduleResult)} />
        <UIText size={12} weight="medium" style={styles.label}>
          Task Scheduler
        </UIText>
      </TouchableOpacity>

      <TouchableOpacity style={styles.gridItem} onPress={onPressRoute} activeOpacity={0.7}>
        <AlgoRoute size={32} color={getStatusColor(!!routeResult)} />
        <UIText size={12} weight="medium" style={styles.label}>
          A* Routing
        </UIText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '47%',
    backgroundColor: Colors.surfaceRaised,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    marginTop: Spacing.sm,
    color: Colors.textPrimary,
  },
});
