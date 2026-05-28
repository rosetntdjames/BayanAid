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
import { FleetDashboard } from '@/components/icons/ui/FleetDashboard';
import { StepBack } from '@/components/icons/ui/StepBack';
import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';

export default function FleetDashboardScreen() {
  const router = useRouter();
  const { trucks, barangays } = useOperationStore();
  const activeTrucks = trucks.filter((t) => t.status !== 'idle').length;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <StepBack size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <FleetDashboard size={24} color={Colors.textSecondary} />
        <UIText weight="bold" size={20} style={styles.title}>Fleet Status</UIText>
        <MonoText size={14} bold color={Colors.accent}>
          {activeTrucks}/{trucks.length} ACTIVE
        </MonoText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {trucks.map((truck) => {
          const barangay = truck.assignedBarangayId
            ? barangays.get(truck.assignedBarangayId)
            : null;

          const TruckIcon =
            truck.status === 'enroute' ? TruckEnRoute
            : truck.status === 'loaded' ? TruckLoaded
            : TruckIdle;
          const truckColor =
            truck.status === 'enroute' ? Colors.accent
            : truck.status === 'loaded' ? Colors.textPrimary
            : Colors.muted;

          return (
            <Card key={truck.id} style={styles.card}>
              {/* Card header */}
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <TruckIcon size={40} color={truckColor} />
                </View>
                <View style={styles.truckInfo}>
                  <MonoText bold size={15}>{truck.id.toUpperCase()}</MonoText>
                  <UIText size={13} color={Colors.textSecondary}>
                    {barangay ? `To: ${barangay.name}` : 'Awaiting Orders'}
                  </UIText>
                  {truck.status !== 'idle' && (
                    <UIText size={11} color={Colors.textMuted} style={{ marginTop: 2 }}>
                      {truck.label}
                    </UIText>
                  )}
                </View>
                {truck.etaMinutes != null && (
                  <View style={styles.etaBox}>
                    <UIText size={10} color={Colors.textMuted} weight="bold">ETA</UIText>
                    <MonoText bold size={18} color={Colors.accent}>{truck.etaMinutes}m</MonoText>
                  </View>
                )}
              </View>

              {/* Utilization bar */}
              <View style={styles.utilizationSection}>
                <View style={styles.utilHeader}>
                  <UIText size={11} color={Colors.textSecondary}>CARGO UTILIZATION</UIText>
                  <MonoText size={12} bold color={truck.utilizationPct >= 80 ? Colors.success : Colors.textPrimary}>
                    {Math.round(truck.utilizationPct)}%
                  </MonoText>
                </View>
                <View style={styles.utilBarBg}>
                  <View
                    style={[
                      styles.utilBarFill,
                      {
                        width: `${truck.utilizationPct}%`,
                        backgroundColor: truck.utilizationPct >= 80 ? Colors.success : Colors.info,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Supply manifest */}
              {truck.manifest.length > 0 ? (
                <View style={styles.manifestSection}>
                  <UIText size={11} color={Colors.textSecondary} style={{ marginBottom: Spacing.xs }}>
                    MANIFEST
                  </UIText>
                  {truck.manifest.map((item, idx) => {
                    const SupIcon = {
                      food: SupplyFood,
                      water: SupplyWater,
                      medical: SupplyMedical,
                      rescue: SupplyRescue,
                    }[item.supplyType] ?? SupplyFood;
                    const bName = barangays.get(item.barangayId)?.name ?? item.barangayId;
                    return (
                      <View key={idx} style={styles.manifestRow}>
                        <SupIcon size={16} color={Colors.accent} />
                        <UIText size={12} style={{ marginLeft: Spacing.sm, flex: 1 }} numberOfLines={1}>
                          {bName} — {item.supplyType}
                        </UIText>
                        <MonoText size={12} bold color={Colors.textSecondary}>
                          {(item.fraction * 100).toFixed(0)}%
                        </MonoText>
                      </View>
                    );
                  })}
                </View>
              ) : truck.status !== 'idle' ? (
                <View style={styles.manifestSection}>
                  <UIText size={11} color={Colors.textMuted}>
                    No supply manifest — run Supply Allocator to assign loads.
                  </UIText>
                </View>
              ) : null}

              {/* Idle trucks: show capacity */}
              {truck.status === 'idle' && (
                <View style={styles.manifestSection}>
                  <View style={styles.capacityRow}>
                    <UIText size={11} color={Colors.textMuted}>Max cargo:</UIText>
                    <MonoText size={12} color={Colors.textSecondary}>{truck.capacityKg} kg / {truck.capacityVol} L</MonoText>
                  </View>
                </View>
              )}
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: Spacing.sm,
  },
  backBtn: {
    padding: Spacing.xs,
    marginRight: Spacing.xs,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  card: { padding: 0, overflow: 'hidden' },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  iconBox: { marginRight: Spacing.md },
  truckInfo: { flex: 1 },
  etaBox: { alignItems: 'flex-end' },
  utilizationSection: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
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
  utilBarFill: { height: '100%', borderRadius: 3 },
  manifestSection: {
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  manifestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  capacityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
