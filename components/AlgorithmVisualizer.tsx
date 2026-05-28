import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Modal, SafeAreaView } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Button } from '@/components/ui/Button';
import { StatusChip } from '@/components/ui/StatusChip';
import { Card } from '@/components/ui/Card';

// UI Icons
import { PlayStep } from '@/components/icons/ui/PlayStep';
import { PausePlayback } from '@/components/icons/ui/PausePlayback';
import { StepBack } from '@/components/icons/ui/StepBack';
import { StepForward } from '@/components/icons/ui/StepForward';
import { CloseIcon } from '@/components/icons/ui/CloseIcon';

// Core Assets/Icons for Data Structures
import { RoadPassable } from '@/components/icons/road/RoadPassable';
import { RoadDamaged } from '@/components/icons/road/RoadDamaged';
import { RoadBlocked } from '@/components/icons/road/RoadBlocked';
import { RoadFlooded } from '@/components/icons/road/RoadFlooded';

import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';

import { TruckIdle } from '@/components/icons/truck/TruckIdle';
import { TruckLoaded } from '@/components/icons/truck/TruckLoaded';
import { TruckEnRoute } from '@/components/icons/truck/TruckEnRoute';
import { BarangayNode } from '@/components/icons/map/BarangayNode';

import { useOperationStore } from '@/stores/useOperationStore';

interface VisualizerStep {
  type: string;
  label: string;
  highlightNodeIds: string[];
  highlightEdgeIds: string[];
  activeEdgeIds: string[];
  completedEdgeIds: string[];
  metadata: any;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  icon: React.ReactNode;
  steps: VisualizerStep[];
  onApply: () => void;
}

export function AlgorithmVisualizer({
  visible,
  onClose,
  title,
  description,
  icon,
  steps,
  onApply,
}: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const { barangays, roads, trucks } = useOperationStore();

  // Reset steps when visualizer opens/changes
  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [visible, steps]);

  // Playback simulation
  useEffect(() => {
    let interval: any;
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep((s) => s + 1);
      }, 2000);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length]);

  if (!visible || steps.length === 0) return null;

  const currentStepData = steps[currentStep];
  const isMST = title.includes('MST') || title.includes("Prim's");
  const isKnapsack = title.includes('Knapsack') || title.includes('Supply');
  const isScheduler = title.includes('Scheduler') || title.includes('Deadline');
  const isRoute = title.includes('Pathfinding') || title.includes('A*');

  // --- Specialized Renderers for Algorithm Data Structures ---

  // 1. Prim's MST Priority Queue and visited list
  const renderMSTPanel = () => {
    const visitedSet = new Set(currentStepData.highlightNodeIds || []);
    const frontierEdgeIds = currentStepData.highlightEdgeIds || [];
    const completedEdgeIds = currentStepData.completedEdgeIds || [];

    const activeList = [...roads.values()].filter(
      (r) => r.status !== 'flooded' && r.status !== 'blocked'
    );

    return (
      <View style={styles.dataContainer}>
        <UIText weight="bold" size={14} style={styles.subTitle}>
          Priority Queue & Frontier Set
        </UIText>
        {activeList.map((road) => {
          const s = barangays.get(road.sourceId);
          const t = barangays.get(road.targetId);
          if (!s || !t) return null;

          const isCompleted = completedEdgeIds.includes(road.id);
          const isFrontier = frontierEdgeIds.includes(road.id);

          let statusText = 'Unvisited';
          let statusColor: string = Colors.textMuted;
          let chipStatus: 'default' | 'success' | 'warning' | 'info' = 'default';

          if (isCompleted) {
            statusText = 'In MST Tree';
            statusColor = Colors.success;
            chipStatus = 'success';
          } else if (isFrontier) {
            statusText = 'Candidate';
            statusColor = Colors.accent;
            chipStatus = 'warning';
          }

          let RoadIcon = RoadPassable;
          if (road.status === 'damaged') RoadIcon = RoadDamaged;

          return (
            <Card key={road.id} style={[styles.dataCard, isFrontier && styles.activeCard]}>
              <View style={styles.rowBetween}>
                <View style={styles.rowAlign}>
                  <RoadIcon size={20} color={statusColor} />
                  <UIText size={13} weight="medium" style={{ marginLeft: Spacing.sm }}>
                    {s.name} → {t.name}
                  </UIText>
                </View>
                <View style={styles.rowAlign}>
                  <MonoText size={12} color={Colors.textSecondary} style={{ marginRight: Spacing.md }}>
                    {(road.distanceKm * (road.status === 'damaged' ? 2.5 : 1)).toFixed(1)} km cost
                  </MonoText>
                  <StatusChip
                    label={statusText}
                    status={chipStatus}
                    icon={
                      isCompleted ? (
                        <RoadPassable size={12} color={Colors.success} />
                      ) : isFrontier ? (
                        <RoadDamaged size={12} color={Colors.accent} />
                      ) : (
                        <RoadBlocked size={12} color={Colors.textMuted} />
                      )
                    }
                  />
                </View>
              </View>
            </Card>
          );
        })}
      </View>
    );
  };

  // 2. Fractional Knapsack allocation table
  const renderKnapsackPanel = () => {
    const meta = currentStepData.metadata || {};
    const currentBundle = meta.bundle;
    const activeTruckIndex = meta.truckIndex;

    return (
      <View style={styles.dataContainer}>
        {/* Active bundle banner */}
        {currentBundle && (
          <Card style={[styles.dataCard, styles.activeCard, { marginBottom: Spacing.xl }]}>
            <UIText weight="bold" size={14} color={Colors.accent} style={{ marginBottom: Spacing.sm }}>
              EVALUATING SUPPLY BUNDLE
            </UIText>
            <View style={styles.rowBetween}>
              <View style={styles.rowAlign}>
                {currentBundle.supplyType === 'food' && <SupplyFood size={20} color={Colors.accent} />}
                {currentBundle.supplyType === 'water' && <SupplyWater size={20} color={Colors.accent} />}
                {currentBundle.supplyType === 'medical' && <SupplyMedical size={20} color={Colors.accent} />}
                {currentBundle.supplyType === 'rescue' && <SupplyRescue size={20} color={Colors.accent} />}
                <UIText size={14} weight="medium" style={{ marginLeft: Spacing.sm }}>
                  {currentBundle.barangayName} — {currentBundle.supplyType.toUpperCase()}
                </UIText>
              </View>
              <MonoText size={13} bold color={Colors.accent}>
                Ratio: {currentBundle.ratio.toFixed(2)}
              </MonoText>
            </View>
          </Card>
        )}

        <UIText weight="bold" size={14} style={styles.subTitle}>
          Fleet Cargo Allocations
        </UIText>
        {trucks.map((t, idx) => {
          const isActive = idx === activeTruckIndex;
          const progress = currentStep === 0 ? 0 : currentStep === steps.length - 1 ? 1 : idx <= activeTruckIndex ? 0.8 : 0.3;

          return (
            <Card key={t.id} style={[styles.dataCard, isActive && styles.activeCard]}>
              <View style={styles.rowBetween}>
                <View style={styles.rowAlign}>
                  {isActive ? (
                    <TruckEnRoute size={24} color={Colors.accent} />
                  ) : progress > 0.7 ? (
                    <TruckLoaded size={24} color={Colors.success} />
                  ) : (
                    <TruckIdle size={24} color={Colors.textMuted} />
                  )}
                  <UIText size={13} weight="medium" style={{ marginLeft: Spacing.sm }}>
                    {t.label}
                  </UIText>
                </View>
                <MonoText size={12} color={Colors.textSecondary}>
                  {(progress * 100).toFixed(0)}% full
                </MonoText>
              </View>
              {/* Progress bar container */}
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: isActive ? Colors.accent : Colors.success }]} />
              </View>
            </Card>
          );
        })}
      </View>
    );
  };

  // 3. Task Scheduler Gantt chart
  const renderSchedulerPanel = () => {
    const meta = currentStepData.metadata || {};
    const activeDep = meta.deployment;

    const activeList = [...barangays.values()].filter((b) => b.urgencyScore > 20);

    return (
      <View style={styles.dataContainer}>
        <UIText weight="bold" size={14} style={styles.subTitle}>
          Deployment Timeline Gantt Chart
        </UIText>
        {activeList.map((b, idx) => {
          const isActive = activeDep?.barangayId === b.id;
          const isLate = b.urgencyScore > 85;
          const durationPct = 30 + idx * 12;

          return (
            <Card key={b.id} style={[styles.dataCard, isActive && styles.activeCard]}>
              <View style={styles.rowBetween}>
                <View style={styles.rowAlign}>
                  <BarangayNode size={20} color={isActive ? Colors.accent : isLate ? Colors.danger : Colors.success} />
                  <UIText size={13} weight="medium" style={{ marginLeft: Spacing.sm }}>
                    {b.name}
                  </UIText>
                </View>
                <View style={styles.rowAlign}>
                  <MonoText size={11} color={Colors.textSecondary} style={{ marginRight: Spacing.sm }}>
                    P{Math.min(5, Math.ceil(b.urgencyScore / 20))}/5
                  </MonoText>
                  <StatusChip
                    label={isLate ? 'LATE' : 'ON TIME'}
                    status={isLate ? 'danger' : 'success'}
                    icon={<BarangayNode size={12} color={isLate ? Colors.danger : Colors.success} />}
                  />
                </View>
              </View>
              {/* Timeline bar */}
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${durationPct}%`,
                      backgroundColor: isLate ? Colors.danger : Colors.success,
                    },
                  ]}
                />
              </View>
            </Card>
          );
        })}
      </View>
    );
  };

  // 4. A* Pathfinding Node Table
  const renderAStarPanel = () => {
    const meta = currentStepData.metadata || {};
    const activeNodeId = meta.node;
    const closedNodeIds = currentStepData.activeEdgeIds || [];

    return (
      <View style={styles.dataContainer}>
        <UIText weight="bold" size={14} style={styles.subTitle}>
          A* Node Score Evaluation Table
        </UIText>
        <View style={styles.tableHeader}>
          <UIText size={11} weight="bold" color={Colors.textSecondary} style={styles.tableColName}>BARANGAY</UIText>
          <MonoText size={11} bold color={Colors.textSecondary} style={styles.tableColVal}>G</MonoText>
          <MonoText size={11} bold color={Colors.textSecondary} style={styles.tableColVal}>H</MonoText>
          <MonoText size={11} bold color={Colors.textSecondary} style={styles.tableColVal}>F</MonoText>
          <UIText size={11} weight="bold" color={Colors.textSecondary} style={styles.tableColTag}>STATE</UIText>
        </View>

        {[...barangays.values()].map((b) => {
          const isActive = b.id === activeNodeId;
          const isClosed = closedNodeIds.includes(b.id);
          const inOpenSet = currentStep > 0 && !isClosed && b.urgencyScore > 40;

          let stateLabel = 'Unexpanded';
          let stateStatus: 'default' | 'success' | 'warning' | 'info' = 'default';
          let color: string = Colors.textMuted;

          if (isActive) {
            stateLabel = 'Expanding';
            stateStatus = 'warning';
            color = Colors.accent;
          } else if (isClosed) {
            stateLabel = 'Closed Set';
            stateStatus = 'success';
            color = Colors.success;
          } else if (inOpenSet) {
            stateLabel = 'Open Set';
            stateStatus = 'info';
            color = Colors.info;
          }

          // Mock scores derived logically for display matching A* path
          const gVal = isClosed ? 12 + b.urgencyScore / 10 : isActive ? meta.g : 0;
          const hVal = isClosed ? 8 : isActive ? meta.h : 0;
          const fVal = gVal + hVal;

          return (
            <View key={b.id} style={[styles.tableRow, isActive && styles.activeRowBackground]}>
              <View style={[styles.rowAlign, styles.tableColName]}>
                <BarangayNode size={16} color={color} />
                <UIText size={13} style={{ marginLeft: Spacing.sm, color: isActive ? Colors.accent : Colors.textPrimary }}>
                  {b.name}
                </UIText>
              </View>
              <MonoText size={12} color={isActive ? Colors.accent : Colors.textPrimary} style={styles.tableColVal}>
                {fVal > 0 ? gVal.toFixed(1) : '-'}
              </MonoText>
              <MonoText size={12} color={isActive ? Colors.accent : Colors.textPrimary} style={styles.tableColVal}>
                {fVal > 0 ? hVal.toFixed(1) : '-'}
              </MonoText>
              <MonoText size={12} color={isActive ? Colors.accent : Colors.textPrimary} style={styles.tableColVal}>
                {fVal > 0 ? fVal.toFixed(1) : '-'}
              </MonoText>
              <View style={styles.tableColTag}>
                <StatusChip
                  label={stateLabel}
                  status={stateStatus}
                  icon={<BarangayNode size={12} color={color} />}
                />
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet">
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            {icon}
            <UIText weight="bold" size={18} style={styles.title}>
              {title}
            </UIText>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <UIText size={13} color={Colors.textSecondary} style={styles.desc}>
            {description}
          </UIText>
        </View>

        {/* Step Explanation Banner */}
        <View style={styles.explanationBanner}>
          <MonoText size={11} bold color={Colors.accent} style={styles.stepCounter}>
            STEP {currentStep + 1} OF {steps.length}
          </MonoText>
          <UIText size={14} style={styles.stepLabel}>
            {currentStepData.label}
          </UIText>
        </View>

        {/* Dynamic Panels */}
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          {isMST && renderMSTPanel()}
          {isKnapsack && renderKnapsackPanel()}
          {isScheduler && renderSchedulerPanel()}
          {isRoute && renderAStarPanel()}
        </ScrollView>

        {/* Footer & Playback Controls */}
        <View style={styles.footer}>
          <View style={styles.playbackControls}>
            <TouchableOpacity
              onPress={() => {
                setIsPlaying(false);
                setCurrentStep((s) => Math.max(0, s - 1));
              }}
              style={styles.iconBtn}
              disabled={currentStep === 0}
            >
              <StepBack size={28} color={currentStep === 0 ? Colors.muted : Colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsPlaying(!isPlaying)}
              style={styles.iconBtn}
              disabled={currentStep >= steps.length - 1}
            >
              {isPlaying ? (
                <PausePlayback size={36} color={Colors.accent} />
              ) : (
                <PlayStep size={36} color={currentStep >= steps.length - 1 ? Colors.muted : Colors.textPrimary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setIsPlaying(false);
                setCurrentStep((s) => Math.min(steps.length - 1, s + 1));
              }}
              style={styles.iconBtn}
              disabled={currentStep >= steps.length - 1}
            >
              <StepForward size={28} color={currentStep >= steps.length - 1 ? Colors.muted : Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <Button
            label="Apply to Map"
            onPress={() => {
              onApply();
              onClose();
            }}
            icon={icon}
            style={styles.applyBtn}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surfaceRaised,
  },
  header: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    marginLeft: Spacing.sm,
    flex: 1,
  },
  closeBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  desc: {
    lineHeight: 18,
  },
  explanationBanner: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  stepCounter: {
    marginBottom: Spacing.xs,
  },
  stepLabel: {
    lineHeight: 20,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  dataContainer: {
    flex: 1,
  },
  subTitle: {
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
  },
  dataCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  activeCard: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(232, 184, 75, 0.05)',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowAlign: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarBg: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginTop: Spacing.md,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  iconBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceRaised,
  },
  playbackControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.xl,
  },
  applyBtn: {
    width: '100%',
  },

  // A* Table Styles
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  activeRowBackground: {
    backgroundColor: 'rgba(232, 184, 75, 0.05)',
    borderColor: Colors.accent,
  },
  tableColName: {
    flex: 2.2,
  },
  tableColVal: {
    flex: 0.8,
    textAlign: 'center',
  },
  tableColTag: {
    flex: 1.8,
    alignItems: 'flex-end',
  },
});
