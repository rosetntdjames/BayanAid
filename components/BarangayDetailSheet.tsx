import React from 'react';
import { View, StyleSheet, ScrollView, Modal, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { StatusChip } from '@/components/ui/StatusChip';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

// Flood icons
import { FloodLevelNone } from '@/components/icons/flood/FloodLevelNone';
import { FloodLevelKnee } from '@/components/icons/flood/FloodLevelKnee';
import { FloodLevelChest } from '@/components/icons/flood/FloodLevelChest';
import { FloodLevelImpassable } from '@/components/icons/flood/FloodLevelImpassable';

// Road icons
import { RoadPassable } from '@/components/icons/road/RoadPassable';
import { RoadDamaged } from '@/components/icons/road/RoadDamaged';
import { RoadFlooded } from '@/components/icons/road/RoadFlooded';
import { RoadBlocked } from '@/components/icons/road/RoadBlocked';
import { CriticalAlert } from '@/components/icons/road/CriticalAlert';

// Supply icons
import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';

// Truck icons
import { TruckIdle } from '@/components/icons/truck/TruckIdle';

// UI icons
import { CloseIcon } from '@/components/icons/ui/CloseIcon';
import { CheckIcon } from '@/components/icons/ui/CheckIcon';
import { OperationsLog as TimelineIcon } from '@/components/icons/ui/OperationsLog';
import { ReportSubmit } from '@/components/icons/ui/ReportSubmit';

import { formatRelativeTime, formatTimestamp } from '@/lib/formatters';
import { useOperationStore } from '@/stores/useOperationStore';
import type { BarangayState } from '@/types';

interface Props {
  visible: boolean;
  onClose: () => void;
  barangay: BarangayState | null;
}

export function BarangayDetailSheet({ visible, onClose, barangay }: Props) {
  const { roads, reports, dispatchTruck, trucks, flagCritical, markResolved } = useOperationStore();

  if (!visible || !barangay) return null;

  // Get connected roads
  const connectedRoads = [...roads.values()].filter(
    (r) => r.sourceId === barangay.id || r.targetId === barangay.id,
  );

  // Get the worst road status for the status chip
  const worstRoadStatus = (() => {
    if (connectedRoads.some((r) => r.status === 'blocked')) return 'blocked';
    if (connectedRoads.some((r) => r.status === 'flooded')) return 'flooded';
    if (connectedRoads.some((r) => r.status === 'damaged')) return 'damaged';
    return 'passable';
  })();

  // Get available idle truck for dispatch
  const idleTruck = trucks.find((t) => t.status === 'idle') ?? null;

  // Get recent reports for this barangay
  const barangayReports = reports
    .filter((r) => r.barangayId === barangay.id)
    .slice(0, 3);

  // Flood icon selection
  const FloodIcon = {
    none: FloodLevelNone,
    knee: FloodLevelKnee,
    chest: FloodLevelChest,
    impassable: FloodLevelImpassable,
  }[barangay.floodLevel] ?? FloodLevelNone;

  const floodChipStatus: 'info' | 'warning' | 'danger' | 'default' =
    barangay.floodLevel === 'none' ? 'default'
    : barangay.floodLevel === 'knee' ? 'info'
    : barangay.floodLevel === 'chest' ? 'warning'
    : 'danger';

  // Road chip
  const RoadIcon = {
    passable: RoadPassable,
    damaged: RoadDamaged,
    flooded: RoadFlooded,
    blocked: RoadBlocked,
  }[worstRoadStatus] ?? RoadPassable;

  const roadChipStatus: 'success' | 'warning' | 'danger' =
    worstRoadStatus === 'passable' ? 'success'
    : worstRoadStatus === 'damaged' ? 'warning'
    : 'danger';

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.sheet}>
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <UIText weight="bold" size={24}>{barangay.name}</UIText>
              <MonoText size={12} color={Colors.textSecondary} style={{ marginTop: 2 }}>
                Last Report: {barangay.lastReportAt ? formatRelativeTime(barangay.lastReportAt) : 'Never'}
              </MonoText>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={28} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>

            {/* Status Chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusScroll}>
              <StatusChip
                label={`Flood: ${barangay.floodLevel.toUpperCase()}`}
                icon={<FloodIcon size={16} color={floodChipStatus === 'default' ? Colors.success : floodChipStatus === 'info' ? Colors.info : floodChipStatus === 'warning' ? Colors.accent : Colors.danger} />}
                status={floodChipStatus}
              />
              <StatusChip
                label={`Roads: ${worstRoadStatus.toUpperCase()}`}
                icon={<RoadIcon size={16} color={roadChipStatus === 'success' ? Colors.success : roadChipStatus === 'warning' ? Colors.accent : Colors.danger} />}
                status={roadChipStatus}
              />
              {barangay.urgencyScore >= 85 && (
                <StatusChip
                  label="CRITICAL"
                  icon={<CriticalAlert size={16} color={Colors.danger} />}
                  status="danger"
                />
              )}
            </ScrollView>

            {/* Casualty Block */}
            <UIText weight="bold" size={15} style={styles.sectionTitle}>Casualties</UIText>
            <View style={styles.casualtyGrid}>
              <CasualtyCard label="AFFECTED" value={barangay.casualties.affected} />
              <CasualtyCard label="DISPLACED" value={barangay.casualties.displaced} />
              <CasualtyCard label="INJURED" value={barangay.casualties.injured} />
              <CasualtyCard
                label="DEATHS"
                value={barangay.casualties.deaths}
                danger={barangay.casualties.deaths > 0}
              />
            </View>

            {/* Supplies Needed */}
            <UIText weight="bold" size={15} style={styles.sectionTitle}>Supplies Needed</UIText>
            <View style={styles.supplyRow}>
              {(['food', 'water', 'medical', 'rescue'] as const).map((type) => {
                const needed = barangay.suppliesNeeded.includes(type);
                const SupIcon = { food: SupplyFood, water: SupplyWater, medical: SupplyMedical, rescue: SupplyRescue }[type];
                return (
                  <View key={type} style={styles.supplyItem}>
                    <View style={[styles.supplyIconBox, { backgroundColor: needed ? Colors.accent : Colors.surfaceRaised }]}>
                      <SupIcon size={28} color={needed ? Colors.bg : Colors.textMuted} />
                    </View>
                    <UIText size={10} color={needed ? Colors.textPrimary : Colors.textMuted} style={{ marginTop: 4, textTransform: 'uppercase' }}>
                      {type}
                    </UIText>
                  </View>
                );
              })}
            </View>

            {/* Road Status */}
            {connectedRoads.length > 0 && (
              <>
                <UIText weight="bold" size={15} style={styles.sectionTitle}>Connected Roads</UIText>
                {connectedRoads.map((road) => {
                  const RIcon = { passable: RoadPassable, damaged: RoadDamaged, flooded: RoadFlooded, blocked: RoadBlocked }[road.status] ?? RoadPassable;
                  const rColor = road.status === 'passable' ? Colors.success : road.status === 'damaged' ? Colors.accent : Colors.danger;
                  return (
                    <View key={road.id} style={styles.roadItem}>
                      <RIcon size={18} color={rColor} />
                      <UIText size={13} color={Colors.textPrimary} style={{ marginLeft: Spacing.sm, flex: 1 }}>
                        {road.classification.charAt(0).toUpperCase() + road.classification.slice(1)} Road
                      </UIText>
                      <MonoText size={11} color={rColor}>{road.status.toUpperCase()}</MonoText>
                    </View>
                  );
                })}
              </>
            )}

            {/* Report History */}
            {barangayReports.length > 0 && (
              <>
                <UIText weight="bold" size={15} style={styles.sectionTitle}>Report History</UIText>
                <View style={styles.timeline}>
                  {barangayReports.map((r, idx) => (
                    <View key={r.id} style={styles.timelineRow}>
                      <View style={styles.timelineNode}>
                        <ReportSubmit size={14} color={Colors.info} />
                      </View>
                      {idx < barangayReports.length - 1 && <View style={styles.timelineStem} />}
                      <View style={styles.timelineContent}>
                        <UIText size={13}>
                          {r.floodLevel.charAt(0).toUpperCase() + r.floodLevel.slice(1)} flood
                          {r.casualties.deaths > 0 ? ` · ${r.casualties.deaths} deaths` : ''}
                        </UIText>
                        <MonoText size={11} color={Colors.textMuted}>{formatTimestamp(r.submittedAt)}</MonoText>
                      </View>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Action Buttons */}
            <UIText weight="bold" size={15} style={styles.sectionTitle}>Actions</UIText>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnPrimary]}
                onPress={() => {
                  if (idleTruck) {
                    dispatchTruck(idleTruck.id, barangay.id);
                    onClose();
                  }
                }}
                disabled={!idleTruck}
                activeOpacity={0.7}
              >
                <TruckIdle size={20} color={idleTruck ? Colors.bg : Colors.muted} />
                <UIText size={13} weight="bold" color={idleTruck ? Colors.bg : Colors.muted} style={{ marginTop: 4 }}>
                  Dispatch
                </UIText>
                {!idleTruck && (
                  <UIText size={10} color={Colors.muted}>No trucks</UIText>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnSecondary]}
                onPress={() => { markResolved(barangay.id); onClose(); }}
                activeOpacity={0.7}
              >
                <CheckIcon size={20} color={Colors.success} />
                <UIText size={13} weight="bold" color={Colors.success} style={{ marginTop: 4 }}>
                  Resolved
                </UIText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnDanger]}
                onPress={() => { flagCritical(barangay.id); onClose(); }}
                activeOpacity={0.7}
              >
                <CriticalAlert size={20} color={Colors.danger} />
                <UIText size={13} weight="bold" color={Colors.danger} style={{ marginTop: 4 }}>
                  Flag Critical
                </UIText>
              </TouchableOpacity>
            </View>

          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function CasualtyCard({ label, value, danger = false }: { label: string; value: number; danger?: boolean }) {
  return (
    <Card style={styles.casualtyCard}>
      <UIText size={11} color={Colors.textMuted}>{label}</UIText>
      <MonoText size={26} bold color={danger && value > 0 ? Colors.danger : Colors.textPrimary} style={{ marginTop: 4 }}>
        {value}
      </MonoText>
    </Card>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 13, 20, 0.75)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surfaceRaised,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    height: 24,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.muted,
  },
  header: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  closeBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  content: { flexShrink: 1 },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl * 2,
  },
  statusScroll: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    color: Colors.textPrimary,
  },
  casualtyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  casualtyCard: {
    width: '47%',
    padding: Spacing.md,
  },
  supplyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  supplyItem: { alignItems: 'center' },
  supplyIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  timeline: { marginBottom: Spacing.sm },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    position: 'relative',
  },
  timelineNode: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
    zIndex: 2,
  },
  timelineStem: {
    position: 'absolute',
    left: 13,
    top: 28,
    width: 2,
    height: Spacing.md + 4,
    backgroundColor: Colors.border,
    zIndex: 1,
  },
  timelineContent: { flex: 1, paddingTop: 4 },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    borderRadius: 12,
    minHeight: 72,
    borderWidth: 1,
  },
  actionBtnPrimary: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  actionBtnSecondary: {
    backgroundColor: 'rgba(46,204,113,0.1)',
    borderColor: Colors.success,
  },
  actionBtnDanger: {
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderColor: Colors.danger,
  },
});
