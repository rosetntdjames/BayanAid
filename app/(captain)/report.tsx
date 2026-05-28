import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StepperInput } from '@/components/ui/StepperInput';
import { ReportSubmit } from '@/components/icons/ui/ReportSubmit';
import { CheckIcon } from '@/components/icons/ui/CheckIcon';
import { CameraIcon } from '@/components/icons/ui/CameraIcon';
import { FloodLevelNone } from '@/components/icons/flood/FloodLevelNone';
import { FloodLevelKnee } from '@/components/icons/flood/FloodLevelKnee';
import { FloodLevelChest } from '@/components/icons/flood/FloodLevelChest';
import { FloodLevelImpassable } from '@/components/icons/flood/FloodLevelImpassable';
import { RoadPassable } from '@/components/icons/road/RoadPassable';
import { RoadDamaged } from '@/components/icons/road/RoadDamaged';
import { RoadFlooded } from '@/components/icons/road/RoadFlooded';
import { RoadBlocked } from '@/components/icons/road/RoadBlocked';
import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSyncStore } from '@/stores/useSyncStore';
import { useOperationStore } from '@/stores/useOperationStore';
import type { FloodLevel, RoadStatus, SupplyType } from '@/types';
import { formatTimestamp } from '@/lib/formatters';

export default function CaptainReportScreen() {
  const { barangayId, signOut } = useAuthStore();
  const { enqueueReport } = useSyncStore();
  const barangays = useOperationStore((s) => s.barangays);
  const roads = useOperationStore((s) => s.roads);
  
  const barangay = barangayId ? barangays.get(barangayId) : null;
  const connectedRoads = [...roads.values()].filter(
    (r) => r.sourceId === barangayId || r.targetId === barangayId
  );

  const [floodLevel, setFloodLevel] = useState<FloodLevel>('none');
  const [roadStatuses, setRoadStatuses] = useState<Record<string, RoadStatus>>({});
  const [casualties, setCasualties] = useState({ affected: 0, displaced: 0, injured: 0, deaths: 0 });
  const [supplies, setSupplies] = useState<SupplyType[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitTime, setSubmitTime] = useState('');

  const toggleSupply = (type: SupplyType) => {
    setSupplies((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleRoadStatus = (id: string, status: RoadStatus) => {
    setRoadStatuses((prev) => ({ ...prev, [id]: status }));
  };

  const handleSubmit = () => {
    if (!barangayId) return;
    const report = {
      id: `rep-${Date.now()}`,
      barangayId,
      floodLevel,
      roadStatuses: Object.entries(roadStatuses).map(([roadId, status]) => ({ roadId, status })),
      casualties,
      suppliesNeeded: supplies,
      submittedAt: new Date().toISOString(),
      source: 'captain' as const,
    };
    enqueueReport(report);
    
    setSubmitTime(formatTimestamp(report.submittedAt));
    setSubmitted(true);
    
    setTimeout(() => {
      setSubmitted(false);
      setFloodLevel('none');
      setRoadStatuses({});
      setCasualties({ affected: 0, displaced: 0, injured: 0, deaths: 0 });
      setSupplies([]);
    }, 2500);
  };

  if (!barangay) return <View style={styles.container} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <UIText weight="bold" size={24}>
            {barangay.name}
          </UIText>
          <UIText size={12} color={Colors.textSecondary}>
            Rapid Situation Report
          </UIText>
        </View>
        <TouchableOpacity onPress={signOut} style={styles.logoutBtn}>
          <MonoText size={12} color={Colors.textSecondary}>LOGOUT</MonoText>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
        {/* Flood Level */}
        <UIText weight="bold" size={16} style={styles.sectionTitle}>
          Current Flood Level
        </UIText>
        <View style={styles.floodGrid}>
          <FloodCard level="none" label="None" icon={FloodLevelNone} current={floodLevel} onSelect={setFloodLevel} />
          <FloodCard level="knee" label="Knee" icon={FloodLevelKnee} current={floodLevel} onSelect={setFloodLevel} />
          <FloodCard level="chest" label="Chest" icon={FloodLevelChest} current={floodLevel} onSelect={setFloodLevel} />
          <FloodCard level="impassable" label="Impassable" icon={FloodLevelImpassable} current={floodLevel} onSelect={setFloodLevel} />
        </View>

        {/* Road Statuses */}
        {connectedRoads.length > 0 && (
          <>
            <UIText weight="bold" size={16} style={styles.sectionTitle}>
              Road Conditions
            </UIText>
            {connectedRoads.map((road) => {
              const neighborId = road.sourceId === barangayId ? road.targetId : road.sourceId;
              const neighborName = barangays.get(neighborId)?.name ?? neighborId;
              const currentStatus = roadStatuses[road.id] || road.status;

              return (
                <View key={road.id} style={styles.roadRow}>
                  <UIText size={14} style={styles.roadLabel}>Road to {neighborName}</UIText>
                  <View style={styles.roadButtons}>
                    <RoadBtn status="passable" icon={RoadPassable} current={currentStatus} onPress={() => handleRoadStatus(road.id, 'passable')} />
                    <RoadBtn status="damaged" icon={RoadDamaged} current={currentStatus} onPress={() => handleRoadStatus(road.id, 'damaged')} />
                    <RoadBtn status="flooded" icon={RoadFlooded} current={currentStatus} onPress={() => handleRoadStatus(road.id, 'flooded')} />
                    <RoadBtn status="blocked" icon={RoadBlocked} current={currentStatus} onPress={() => handleRoadStatus(road.id, 'blocked')} />
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Casualties */}
        <UIText weight="bold" size={16} style={styles.sectionTitle}>
          Casualties & Displaced
        </UIText>
        <View style={styles.casualtyGrid}>
          <View style={styles.stepperWrap}>
            <StepperInput label="Affected" value={casualties.affected} onChange={(v) => setCasualties({ ...casualties, affected: v })} step={10} />
          </View>
          <View style={styles.stepperWrap}>
            <StepperInput label="Displaced" value={casualties.displaced} onChange={(v) => setCasualties({ ...casualties, displaced: v })} step={5} />
          </View>
          <View style={styles.stepperWrap}>
            <StepperInput label="Injured" value={casualties.injured} onChange={(v) => setCasualties({ ...casualties, injured: v })} />
          </View>
          <View style={styles.stepperWrap}>
            <StepperInput label="Deaths" value={casualties.deaths} onChange={(v) => setCasualties({ ...casualties, deaths: v })} dangerLevel />
          </View>
        </View>

        {/* Supplies */}
        <UIText weight="bold" size={16} style={styles.sectionTitle}>
          Critical Supplies Needed
        </UIText>
        <View style={styles.supplyRow}>
          <SupplyChip type="food" icon={SupplyFood} active={supplies.includes('food')} onPress={() => toggleSupply('food')} />
          <SupplyChip type="water" icon={SupplyWater} active={supplies.includes('water')} onPress={() => toggleSupply('water')} />
          <SupplyChip type="medical" icon={SupplyMedical} active={supplies.includes('medical')} onPress={() => toggleSupply('medical')} />
          <SupplyChip type="rescue" icon={SupplyRescue} active={supplies.includes('rescue')} onPress={() => toggleSupply('rescue')} />
        </View>

        {/* Photo Capture */}
        <View style={styles.photoSection}>
          <TouchableOpacity style={styles.photoBtn}>
            <CameraIcon size={32} color={Colors.textPrimary} />
            <UIText size={14} style={{ marginTop: Spacing.xs }}>Add Photo</UIText>
          </TouchableOpacity>
        </View>

        {/* Submit */}
        {submitted ? (
          <View style={styles.submittedBox}>
            <CheckIcon size={32} color={Colors.success} />
            <UIText weight="bold" size={16} color={Colors.success} style={{ marginTop: Spacing.sm }}>
              Report Submitted
            </UIText>
            <MonoText size={12} color={Colors.success} style={{ marginTop: 4 }}>
              {submitTime}
            </MonoText>
          </View>
        ) : (
          <Button
            label="Submit Report"
            onPress={handleSubmit}
            icon={<ReportSubmit size={24} color={Colors.bg} />}
            style={styles.submitBtn}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Helpers

function FloodCard({ level, label, icon: Icon, current, onSelect }: any) {
  const active = current === level;
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.floodCard, active && styles.floodCardActive]}
      onPress={() => onSelect(level)}
    >
      <Icon size={48} color={active ? Colors.accent : Colors.textSecondary} />
      <UIText size={14} color={active ? Colors.accent : Colors.textSecondary} weight={active ? 'bold' : 'regular'} style={{ marginTop: Spacing.sm }}>
        {label}
      </UIText>
    </TouchableOpacity>
  );
}

function RoadBtn({ status, icon: Icon, current, onPress }: any) {
  const active = current === status;
  let color: string = Colors.textMuted;
  let bg: string = Colors.surface;
  
  if (active) {
    bg = Colors.accent;
    color = Colors.bg;
    if (status === 'passable') bg = Colors.success;
    if (status === 'flooded' || status === 'blocked') bg = Colors.danger;
  }

  return (
    <TouchableOpacity style={[styles.roadBtn, { backgroundColor: bg }]} onPress={onPress}>
      <Icon size={24} color={color} />
    </TouchableOpacity>
  );
}

function SupplyChip({ type, icon: Icon, active, onPress }: any) {
  return (
    <TouchableOpacity style={styles.supplyChip} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.supplyIconBox, { backgroundColor: active ? Colors.accent : Colors.surfaceRaised }]}>
        <Icon size={28} color={active ? Colors.bg : Colors.textMuted} />
      </View>
      <UIText size={11} color={active ? Colors.textPrimary : Colors.textMuted} style={{ marginTop: Spacing.xs, textTransform: 'uppercase' }}>
        {type}
      </UIText>
    </TouchableOpacity>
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
    padding: Spacing.xl,
    paddingTop: Spacing.xl,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  logoutBtn: {
    padding: Spacing.sm,
  },
  content: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxl * 2,
  },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  floodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  floodCard: {
    width: '47%',
    aspectRatio: 1,
    backgroundColor: Colors.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floodCardActive: {
    backgroundColor: Colors.surface,
    borderColor: Colors.accent,
    borderWidth: 2,
  },
  roadRow: {
    marginBottom: Spacing.md,
  },
  roadLabel: {
    marginBottom: Spacing.xs,
  },
  roadButtons: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  roadBtn: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderColor: Colors.border,
  },
  casualtyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  stepperWrap: {
    width: '47%',
  },
  supplyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  supplyChip: {
    alignItems: 'center',
  },
  supplyIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSection: {
    marginTop: Spacing.xl,
  },
  photoBtn: {
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    marginTop: Spacing.xxl,
    minHeight: 56,
  },
  submittedBox: {
    marginTop: Spacing.xxl,
    height: 56,
    borderRadius: 8,
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderWidth: 1,
    borderColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
