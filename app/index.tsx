import React from 'react';
import { View, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/stores/useAuthStore';

export default function LoginScreen() {
  const setDemoRole = useAuthStore((s) => s.setDemoRole);

  const handleCoordinatorLogin = () => {
    setDemoRole('coordinator');
  };

  const handleCaptainLogin = () => {
    // Default to a specific barangay for demo purposes
    setDemoRole('captain', 'brgy-2');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <UIText weight="bold" size={48} color={Colors.textPrimary} style={styles.title}>
            Bayan<UIText weight="bold" size={48} color={Colors.accent}>Aid</UIText>
          </UIText>
          <UIText size={16} color={Colors.textSecondary} style={styles.subtitle}>
            Disaster Relief Coordination Platform
          </UIText>
          <View style={styles.badge}>
            <MonoText size={12} color={Colors.accent}>v1.0 • EASTERN SAMAR LGU</MonoText>
          </View>
        </View>

        <View style={styles.content}>
          <UIText size={18} weight="medium" color={Colors.textPrimary} style={styles.prompt}>
            Select your role to continue:
          </UIText>

          <Card style={styles.card}>
            <UIText weight="bold" size={20} color={Colors.textPrimary} style={styles.roleTitle}>
              LGU Coordinator
            </UIText>
            <UIText size={14} color={Colors.textSecondary} style={styles.roleDesc}>
              Access the mission-control dashboard. View live ground reports, run algorithm simulations, and dispatch relief fleets.
            </UIText>
            <Button
              label="Enter Operations Center"
              onPress={handleCoordinatorLogin}
              style={styles.button}
            />
          </Card>

          <Card style={styles.card}>
            <UIText weight="bold" size={20} color={Colors.textPrimary} style={styles.roleTitle}>
              Barangay Captain
            </UIText>
            <UIText size={14} color={Colors.textSecondary} style={styles.roleDesc}>
              Access the offline-first field terminal. Submit rapid situation reports and request supplies for your barangay.
            </UIText>
            <Button
              label="Enter Field Terminal"
              variant="secondary"
              onPress={handleCaptainLogin}
              style={styles.button}
            />
          </Card>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  title: {
    letterSpacing: -1,
  },
  subtitle: {
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  badge: {
    marginTop: Spacing.md,
    backgroundColor: 'rgba(232, 184, 75, 0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  prompt: {
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  card: {
    marginBottom: Spacing.lg,
  },
  roleTitle: {
    marginBottom: Spacing.xs,
  },
  roleDesc: {
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  button: {
    width: '100%',
  },
});
