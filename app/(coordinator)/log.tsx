import React from 'react';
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
import { formatTimestamp } from '@/lib/formatters';

// Mock data for demo since we don't have a persistent log store yet
const MOCK_EVENTS = [
  { id: '1', type: 'report', desc: 'Report received from San Roque', time: new Date(Date.now() - 5 * 60000).toISOString() },
  { id: '2', type: 'dispatch', desc: 'Truck Alpha dispatched to Santa Cruz', time: new Date(Date.now() - 15 * 60000).toISOString() },
  { id: '3', type: 'algo', desc: 'MST Network updated (12/14 reachable)', time: new Date(Date.now() - 16 * 60000).toISOString() },
  { id: '4', type: 'report', desc: 'Report received from Poblacion', time: new Date(Date.now() - 45 * 60000).toISOString() },
];

export default function OperationsLogScreen() {
  const router = useRouter();

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'report': return <ReportSubmit size={20} color={Colors.info} />;
      case 'dispatch': return <TruckEnRoute size={20} color={Colors.accent} />;
      case 'algo': return <AlgoMST size={20} color={Colors.success} />;
      default: return <LogIcon size={20} color={Colors.textSecondary} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <StepBack size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <UIText weight="bold" size={20} style={styles.title}>
          Operations Log
        </UIText>
        <LogIcon size={24} color={Colors.textSecondary} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.timelineLine} />
        
        {MOCK_EVENTS.map((event, index) => (
          <View key={event.id} style={styles.eventRow}>
            <View style={styles.iconNode}>
              {getEventIcon(event.type)}
            </View>
            <View style={styles.eventContent}>
              <UIText size={14} style={styles.eventDesc}>
                {event.desc}
              </UIText>
              <MonoText size={12} color={Colors.textSecondary}>
                {formatTimestamp(event.time)}
              </MonoText>
            </View>
          </View>
        ))}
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
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    padding: Spacing.xs,
    marginRight: Spacing.md,
  },
  title: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
    paddingLeft: 40,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 40 + 11, // paddingLeft + half iconNode width
    width: 2,
    backgroundColor: Colors.border,
  },
  eventRow: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  iconNode: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.lg,
    marginLeft: -1, // optical alignment
    borderWidth: 2,
    borderColor: Colors.bg,
  },
  eventContent: {
    flex: 1,
    paddingTop: 2,
  },
  eventDesc: {
    marginBottom: 4,
    lineHeight: 20,
  },
});
