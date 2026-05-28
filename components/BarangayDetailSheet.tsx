import React from 'react';
import { View, StyleSheet, ScrollView, Modal, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { StatusChip } from '@/components/ui/StatusChip';
import { Card } from '@/components/ui/Card';
import { FloodLevelKnee } from '@/components/icons/flood/FloodLevelKnee';
import { RoadDamaged } from '@/components/icons/road/RoadDamaged';
import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';
import { CloseIcon } from '@/components/icons/ui/CloseIcon';
import { formatRelativeTime } from '@/lib/formatters';
import type { BarangayState } from '@/types';

interface Props {
  visible: boolean;
  onClose: () => void;
  barangay: BarangayState | null;
}

export function BarangayDetailSheet({ visible, onClose, barangay }: Props) {
  if (!visible || !barangay) return null;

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
              <UIText weight="bold" size={24}>
                {barangay.name}
              </UIText>
              <MonoText size={12} color={Colors.textSecondary} style={{ marginTop: 4 }}>
                Last Report: {barangay.lastReportAt ? formatRelativeTime(barangay.lastReportAt) : 'Never'}
              </MonoText>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={28} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
            {/* Status Row */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusScroll}>
              <StatusChip
                label={`Flood: ${barangay.floodLevel.toUpperCase()}`}
                icon={<FloodLevelKnee size={16} color={Colors.info} />}
                status="info"
              />
              <StatusChip
                label="Road: Damaged" // Example
                icon={<RoadDamaged size={16} color={Colors.accent} />}
                status="warning"
              />
            </ScrollView>

            {/* Casualties Block */}
            <UIText weight="bold" size={16} style={styles.sectionTitle}>
              Casualties & Displaced
            </UIText>
            <View style={styles.casualtyGrid}>
              <Card style={styles.casualtyCard}>
                <UIText size={12} color={Colors.textMuted}>AFFECTED</UIText>
                <MonoText size={24} bold style={{ marginTop: Spacing.sm }}>
                  {barangay.casualties.affected}
                </MonoText>
              </Card>
              <Card style={styles.casualtyCard}>
                <UIText size={12} color={Colors.textMuted}>DISPLACED</UIText>
                <MonoText size={24} bold style={{ marginTop: Spacing.sm }}>
                  {barangay.casualties.displaced}
                </MonoText>
              </Card>
              <Card style={styles.casualtyCard}>
                <UIText size={12} color={Colors.textMuted}>INJURED</UIText>
                <MonoText size={24} bold style={{ marginTop: Spacing.sm }}>
                  {barangay.casualties.injured}
                </MonoText>
              </Card>
              <Card style={styles.casualtyCard}>
                <UIText size={12} color={Colors.textMuted}>DEATHS</UIText>
                <MonoText size={24} bold color={barangay.casualties.deaths > 0 ? Colors.danger : Colors.textPrimary} style={{ marginTop: Spacing.sm }}>
                  {barangay.casualties.deaths}
                </MonoText>
              </Card>
            </View>

            {/* Supplies Needed */}
            <UIText weight="bold" size={16} style={styles.sectionTitle}>
              Critical Supplies Needed
            </UIText>
            <View style={styles.supplyRow}>
              <SupplyIcon type="food" active={barangay.suppliesNeeded.includes('food')} />
              <SupplyIcon type="water" active={barangay.suppliesNeeded.includes('water')} />
              <SupplyIcon type="medical" active={barangay.suppliesNeeded.includes('medical')} />
              <SupplyIcon type="rescue" active={barangay.suppliesNeeded.includes('rescue')} />
            </View>

          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

function SupplyIcon({ type, active }: { type: string; active: boolean }) {
  const color = active ? Colors.bg : Colors.textMuted;
  const bg = active ? Colors.accent : Colors.surfaceRaised;

  let Icon;
  switch (type) {
    case 'food': Icon = SupplyFood; break;
    case 'water': Icon = SupplyWater; break;
    case 'medical': Icon = SupplyMedical; break;
    case 'rescue': Icon = SupplyRescue; break;
    default: return null;
  }

  return (
    <View style={styles.supplyIconWrapper}>
      <View style={[styles.supplyIconContainer, { backgroundColor: bg }]}>
        <Icon size={28} color={color} />
      </View>
      <UIText size={11} color={active ? Colors.textPrimary : Colors.textMuted} style={{ marginTop: Spacing.xs, textTransform: 'uppercase' }}>
        {type}
      </UIText>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(8, 13, 20, 0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surfaceRaised,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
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
    paddingBottom: Spacing.lg,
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
  content: {
    flexShrink: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl * 2,
  },
  statusScroll: {
    flexDirection: 'row',
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  casualtyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  casualtyCard: {
    width: '47%',
    padding: Spacing.md,
  },
  supplyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
  },
  supplyIconWrapper: {
    alignItems: 'center',
  },
  supplyIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
