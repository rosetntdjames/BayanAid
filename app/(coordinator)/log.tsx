import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { OperationsLog as LogIcon } from '@/components/icons/ui/OperationsLog';
import { StepBack } from '@/components/icons/ui/StepBack';
import { ReportSubmit } from '@/components/icons/ui/ReportSubmit';
import { TruckEnRoute } from '@/components/icons/truck/TruckEnRoute';
import { AlgoMST } from '@/components/icons/algo/AlgoMST';
import { AlgoKnapsack } from '@/components/icons/algo/AlgoKnapsack';
import { AlgoScheduler } from '@/components/icons/algo/AlgoScheduler';
import { AlgoRoute } from '@/components/icons/algo/AlgoRoute';
import { CriticalAlert } from '@/components/icons/road/CriticalAlert';
import { CheckIcon } from '@/components/icons/ui/CheckIcon';
import { formatTimestamp } from '@/lib/formatters';
import { useOperationStore, type OperationEventType } from '@/stores/useOperationStore';

type FilterKey = OperationEventType | 'all';

const FILTER_OPTIONS: { key: FilterKey; icon: React.ReactNode; label: string }[] = [
  {
    key: 'all',
    icon: <LogIcon size={18} color={Colors.textSecondary} />,
    label: 'All',
  },
  {
    key: 'report',
    icon: <ReportSubmit size={18} color={Colors.info} />,
    label: 'Reports',
  },
  {
    key: 'dispatch',
    icon: <TruckEnRoute size={18} color={Colors.accent} />,
    label: 'Dispatches',
  },
  {
    key: 'algo',
    icon: <AlgoMST size={18} color={Colors.success} />,
    label: 'Algorithms',
  },
  {
    key: 'critical',
    icon: <CriticalAlert size={18} color={Colors.danger} />,
    label: 'Critical',
  },
  {
    key: 'resolved',
    icon: <CheckIcon size={18} color={Colors.success} />,
    label: 'Resolved',
  },
];

function getEventIcon(type: OperationEventType, algoType?: string) {
  switch (type) {
    case 'report': return <ReportSubmit size={16} color={Colors.info} />;
    case 'dispatch': return <TruckEnRoute size={16} color={Colors.accent} />;
    case 'algo':
      if (algoType === 'knapsack') return <AlgoKnapsack size={16} color={Colors.success} />;
      if (algoType === 'scheduler') return <AlgoScheduler size={16} color={Colors.success} />;
      if (algoType === 'route') return <AlgoRoute size={16} color={Colors.success} />;
      return <AlgoMST size={16} color={Colors.success} />;
    case 'critical': return <CriticalAlert size={16} color={Colors.danger} />;
    case 'resolved': return <CheckIcon size={16} color={Colors.success} />;
    default: return <LogIcon size={16} color={Colors.textSecondary} />;
  }
}

function getEventColor(type: OperationEventType): string {
  switch (type) {
    case 'report': return Colors.info;
    case 'dispatch': return Colors.accent;
    case 'algo': return Colors.success;
    case 'critical': return Colors.danger;
    case 'resolved': return Colors.success;
    default: return Colors.textSecondary;
  }
}

export default function OperationsLogScreen() {
  const router = useRouter();
  const { operationEvents } = useOperationStore();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const filtered = activeFilter === 'all'
    ? operationEvents
    : operationEvents.filter((e) => e.type === activeFilter);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <StepBack size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <UIText weight="bold" size={20} style={styles.title}>Operations Log</UIText>
        <MonoText size={13} bold color={Colors.accent}>{operationEvents.length} EVENTS</MonoText>
      </View>

      {/* Filter bar — icon-only toggles */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterBarContent}
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeFilter === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[styles.filterBtn, isActive && styles.filterBtnActive]}
              onPress={() => setActiveFilter(opt.key)}
              activeOpacity={0.7}
            >
              {opt.icon}
              {isActive && (
                <UIText size={11} color={Colors.accent} style={{ marginLeft: 4 }}>
                  {opt.label}
                </UIText>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Event count */}
      <View style={styles.countRow}>
        <UIText size={12} color={Colors.textMuted}>
          {filtered.length} event{filtered.length !== 1 ? 's' : ''}
          {activeFilter !== 'all' ? ` — ${FILTER_OPTIONS.find((f) => f.key === activeFilter)?.label}` : ''}
        </UIText>
      </View>

      {/* Timeline */}
      <ScrollView contentContainerStyle={styles.content}>
        {filtered.length === 0 ? (
          <UIText size={14} color={Colors.textMuted} style={styles.emptyText}>
            No events match this filter.
          </UIText>
        ) : (
          filtered.map((event, index) => {
            const isLast = index === filtered.length - 1;
            const eventColor = getEventColor(event.type);
            return (
              <View key={event.id} style={styles.eventRow}>
                {/* Stem line */}
                <View style={styles.stemColumn}>
                  <View style={[styles.iconNode, { borderColor: eventColor }]}>
                    {getEventIcon(event.type, event.algoType)}
                  </View>
                  {!isLast && <View style={styles.stemLine} />}
                </View>

                {/* Content */}
                <View style={[styles.eventContent, !isLast && styles.eventContentBorder]}>
                  <UIText size={14} style={styles.eventDesc}>{event.description}</UIText>
                  <MonoText size={11} color={Colors.textMuted}>{formatTimestamp(event.timestamp)}</MonoText>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    padding: Spacing.xs,
    marginRight: Spacing.md,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
  filterBar: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    maxHeight: 52,
  },
  filterBarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceRaised,
    minHeight: 36,
  },
  filterBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(232, 184, 75, 0.1)',
  },
  countRow: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  content: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    paddingHorizontal: Spacing.lg,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: Spacing.xxl,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stemColumn: {
    alignItems: 'center',
    width: 36,
  },
  iconNode: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  stemLine: {
    width: 2,
    flex: 1,
    minHeight: Spacing.xl,
    backgroundColor: Colors.border,
    marginTop: 2,
  },
  eventContent: {
    flex: 1,
    paddingLeft: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  eventContentBorder: {
    // No hard border — stem line provides the visual connection
  },
  eventDesc: {
    marginBottom: 4,
    lineHeight: 20,
  },
});
