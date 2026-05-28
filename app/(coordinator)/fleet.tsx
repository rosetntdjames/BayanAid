import React from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Card } from '@/components/ui/Card';
import { useOperationStore } from '@/stores/useOperationStore';
import { TruckIdle } from '@/components/icons/truck/TruckIdle';
import { TruckLoaded } from '@/components/icons/truck/TruckLoaded';
import { TruckEnRoute } from '@/components/icons/truck/TruckEnRoute';
import { StepBack } from '@/components/icons/ui/StepBack'; // as back button

export default function FleetDashboardScreen() {
  const router = useRouter();
  const { trucks, barangays } = useOperationStore();
  const activeTrucks = trucks.filter((t) => t.status !== 'idle').length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <StepBack size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <UIText weight="bold" size={20} style={styles.title}>
          Fleet Status
        </UIText>
        <MonoText size={16} bold color={Colors.accent}>
          {activeTrucks}/{trucks.length} ACTIVE
        </MonoText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {trucks.map((truck) => {
          const barangay = truck.assignedBarangayId
            ? barangays.get(truck.assignedBarangayId)
            : null;

          return (
            <Card key={truck.id} style={styles.card} onPress={() => {}}>
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  {truck.status === 'idle' && <TruckIdle size={32} color={Colors.muted} />}
                  {truck.status === 'loaded' && <TruckLoaded size={32} color={Colors.textPrimary} />}
                  {truck.status === 'enroute' && <TruckEnRoute size={32} color={Colors.accent} />}
                </View>

                <View style={styles.truckInfo}>
                  <MonoText bold size={16}>
                    {truck.id.toUpperCase()}
                  </MonoText>
                  <UIText size={14} color={Colors.textSecondary}>
                    {barangay ? `To: ${barangay.name}` : 'Awaiting Orders'}
                  </UIText>
                </View>

                {truck.etaMinutes && (
                  <View style={styles.etaBox}>
                    <UIText size={10} color={Colors.textMuted} weight="bold">
                      ETA
                    </UIText>
                    <MonoText bold size={16} color={Colors.accent}>
                      {truck.etaMinutes}m
                    </MonoText>
                  </View>
                )}
              </View>

              <View style={styles.utilizationSection}>
                <View style={styles.utilHeader}>
                  <UIText size={12} color={Colors.textSecondary}>
                    CAPACITY UTILIZATION
                  </UIText>
                  <MonoText size={12} bold>
                    {Math.round(truck.utilizationPct)}%
                  </MonoText>
                </View>
                <View style={styles.utilBarBg}>
                  <View
                    style={[
                      styles.utilBarFill,
                      { width: `${truck.utilizationPct}%` },
                    ]}
                  />
                </View>
              </View>
            </Card>
          );
        })}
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
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  iconBox: {
    marginRight: Spacing.md,
  },
  truckInfo: {
    flex: 1,
  },
  etaBox: {
    alignItems: 'flex-end',
  },
  utilizationSection: {
    padding: Spacing.lg,
    paddingTop: 0,
  },
  utilHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  utilBarBg: {
    height: 6,
    backgroundColor: Colors.surfaceRaised,
    borderRadius: 3,
    overflow: 'hidden',
  },
  utilBarFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 3,
  },
});
