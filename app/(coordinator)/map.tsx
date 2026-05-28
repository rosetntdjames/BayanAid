import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { MapOverlay } from '@/components/map/MapOverlay';
import { AlgorithmGrid } from '@/components/map/AlgorithmGrid';
import { SignalStrength } from '@/components/icons/road/SignalStrength';
import { SyncPending } from '@/components/icons/ui/SyncPending';
import { ReportSubmit } from '@/components/icons/ui/ReportSubmit';
import { useOperationStore } from '@/stores/useOperationStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSyncStore } from '@/stores/useSyncStore';
import { formatRelativeTime } from '@/lib/formatters';

export default function CoordinatorMapScreen() {
  const router = useRouter();
  const { activeOperation, reports } = useOperationStore();
  const { signOut } = useAuthStore();
  const { syncQueueDepth, isOnline } = useSyncStore();

  const [panelExpanded, setPanelExpanded] = useState(false);

  // Initial region for Eastern Samar demo
  const initialRegion = {
    latitude: 11.61,
    longitude: 125.43,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <UIText weight="bold" size={20}>
            Bayan<UIText weight="bold" color={Colors.accent}>Aid</UIText>
          </UIText>
          <UIText size={12} color={Colors.textSecondary}>
            {activeOperation?.name ?? 'No Active Operation'}
          </UIText>
        </View>

        <View style={styles.topCenter}>
          <SignalStrength size={20} color={Colors.danger} />
          <MonoText size={16} bold style={styles.signalText}>
            SIG 3
          </MonoText>
          <UIText size={12} color={Colors.textSecondary}>
            E. SAMAR
          </UIText>
        </View>

        <View style={styles.topRight}>
          {syncQueueDepth > 0 && <SyncPending size={24} color={Colors.accent} />}
          <TouchableOpacity onPress={signOut} style={styles.avatar}>
            <MonoText size={14} bold color={Colors.bg}>
              OC
            </MonoText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Map Canvas */}
      <View style={styles.mapContainer}>
        {Platform.OS !== 'web' ? (() => {
          const MapView = require('react-native-maps').default;
          const { PROVIDER_DEFAULT } = require('react-native-maps');
          return (
            <MapView
              provider={PROVIDER_DEFAULT}
              style={StyleSheet.absoluteFill}
              initialRegion={initialRegion}
              customMapStyle={mapStyleDark}
              pitchEnabled={false}
            />
          );
        })() : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#242f3e' }]} />
        )}
        {/* Skia Overlay */}
        <MapOverlay />
      </View>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => router.push('/(captain)/report')}
      >
        <ReportSubmit size={24} color={Colors.bg} />
      </TouchableOpacity>

      {/* Bottom Floating Panel */}
      <View style={[styles.bottomPanel, panelExpanded && styles.bottomPanelExpanded]}>
        <TouchableOpacity
          style={styles.panelHeader}
          onPress={() => setPanelExpanded(!panelExpanded)}
          activeOpacity={0.7}
        >
          <View style={styles.handle} />
          <View style={styles.statStrip}>
            <View style={styles.stat}>
              <UIText size={12} color={Colors.textSecondary}>
                CRITICAL
              </UIText>
              <MonoText size={18} bold color={Colors.danger}>
                2
              </MonoText>
            </View>
            <View style={styles.stat}>
              <UIText size={12} color={Colors.textSecondary}>
                TRUCKS
              </UIText>
              <MonoText size={18} bold>
                3/3
              </MonoText>
            </View>
            <View style={styles.stat}>
              <UIText size={12} color={Colors.textSecondary}>
                REPORTS
              </UIText>
              <MonoText size={18} bold>
                {reports.length}
              </MonoText>
            </View>
          </View>
        </TouchableOpacity>

        {panelExpanded && (
          <ScrollView style={styles.panelContent} showsVerticalScrollIndicator={false}>
            <AlgorithmGrid
              onPressMST={() => {}} // TODO: Hook up visualizer
              onPressKnapsack={() => {}}
              onPressScheduler={() => {}}
              onPressRoute={() => {}}
            />

            <UIText weight="bold" size={16} style={styles.feedTitle}>
              Recent Reports
            </UIText>
            {reports.slice(0, 5).map((r) => (
              <View key={r.id} style={styles.feedItem}>
                <UIText size={14}>{r.barangayId}</UIText>
                <MonoText size={12} color={Colors.textSecondary}>
                  {formatRelativeTime(r.submittedAt)}
                </MonoText>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

// Minimal dark mode style for react-native-maps
const mapStyleDark = [
  { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  {
    featureType: 'administrative.locality',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#d59563' }],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#17263c' }],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{ color: '#515c6d' }],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    zIndex: 10,
  },
  topLeft: {
    flex: 1,
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  signalText: {
    color: Colors.danger,
    marginHorizontal: Spacing.xs,
  },
  topRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
    zIndex: 20,
  },
  bottomPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surfaceRaised,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
    zIndex: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomPanelExpanded: {
    height: '65%',
  },
  panelHeader: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    minHeight: Spacing.sheetHandle,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.muted,
    marginBottom: Spacing.md,
  },
  statStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  stat: {
    alignItems: 'center',
  },
  panelContent: {
    flex: 1,
  },
  feedTitle: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  feedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
});
