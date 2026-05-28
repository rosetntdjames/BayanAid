import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Modal, SafeAreaView } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Button } from '@/components/ui/Button';
import { PlayStep } from '@/components/icons/ui/PlayStep';
import { PausePlayback } from '@/components/icons/ui/PausePlayback';
import { StepBack } from '@/components/icons/ui/StepBack';
import { StepForward } from '@/components/icons/ui/StepForward';
import { CloseIcon } from '@/components/icons/ui/CloseIcon';

interface VisualizerStep {
  label: string;
  // Simplified for demo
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

  // Playback simulation for demo
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentStep < steps.length - 1) {
      interval = setInterval(() => {
        setCurrentStep((s) => s + 1);
      }, 1000);
    } else if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet">
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            {icon}
            <UIText weight="bold" size={20} style={styles.title}>
              {title}
            </UIText>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <UIText size={14} color={Colors.textSecondary} style={styles.desc}>
            {description}
          </UIText>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          {steps[currentStep] && (
            <View style={styles.stepBox}>
              <MonoText size={12} color={Colors.accent} style={styles.stepCounter}>
                STEP {currentStep + 1} OF {steps.length}
              </MonoText>
              <UIText size={16} style={styles.stepLabel}>
                {steps[currentStep].label}
              </UIText>
            </View>
          )}

          {/* Placeholders for algorithm-specific data structures */}
          <View style={styles.dataViz}>
            <UIText color={Colors.textMuted} size={14} style={{ textAlign: 'center' }}>
              [ Algorithm Data Structure Rendering ]
            </UIText>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.playbackControls}>
            <TouchableOpacity
              onPress={() => setCurrentStep((s) => Math.max(0, s - 1))}
              style={styles.iconBtn}
              disabled={currentStep === 0}
            >
              <StepBack size={32} color={currentStep === 0 ? Colors.muted : Colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsPlaying(!isPlaying)}
              style={styles.iconBtn}
              disabled={currentStep >= steps.length - 1}
            >
              {isPlaying ? (
                <PausePlayback size={40} color={Colors.accent} />
              ) : (
                <PlayStep size={40} color={currentStep >= steps.length - 1 ? Colors.muted : Colors.textPrimary} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
              style={styles.iconBtn}
              disabled={currentStep >= steps.length - 1}
            >
              <StepForward size={32} color={currentStep >= steps.length - 1 ? Colors.muted : Colors.textPrimary} />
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
    padding: Spacing.xl,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  title: {
    marginLeft: Spacing.sm,
    flex: 1,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  desc: {
    lineHeight: 20,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  stepBox: {
    backgroundColor: Colors.surface,
    padding: Spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
  },
  stepCounter: {
    marginBottom: Spacing.sm,
  },
  stepLabel: {
    lineHeight: 24,
  },
  dataViz: {
    height: 200,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: Spacing.xl,
    borderTopWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceRaised,
  },
  playbackControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.xl,
  },
  iconBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyBtn: {
    width: '100%',
  },
});
