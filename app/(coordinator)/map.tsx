import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { MapOverlay } from '@/components/map/MapOverlay';
import { AlgorithmGrid } from '@/components/map/AlgorithmGrid';
import { SignalStrength } from '@/components/icons/road/SignalStrength';
import { SyncPending } from '@/components/icons/ui/SyncPending';
import { OfflineBadge } from '@/components/icons/ui/OfflineBadge';
import { ReportSubmit } from '@/components/icons/ui/ReportSubmit';
import { FleetDashboard } from '@/components/icons/ui/FleetDashboard';
import { OperationsLog as LogIcon } from '@/components/icons/ui/OperationsLog';
import { MSTEdgeIndicator } from '@/components/icons/map/MSTEdgeIndicator';
import { RouteArrow } from '@/components/icons/map/RouteArrow';
import { BarangayNode } from '@/components/icons/map/BarangayNode';
import { useOperationStore } from '@/stores/useOperationStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSyncStore } from '@/stores/useSyncStore';
import { formatRelativeTime } from '@/lib/formatters';

// Sheets & Visualizer
import { BarangayDetailSheet } from '@/components/BarangayDetailSheet';
import { AlgorithmVisualizer } from '@/components/AlgorithmVisualizer';

// Algorithm Step Builders
import { buildPrimsVisualizerSteps } from '@/lib/algorithms/primsVisualizer';
import { buildKnapsackVisualizerSteps } from '@/lib/algorithms/fractionalKnapsackVisualizer';
import { buildSchedulerVisualizerSteps } from '@/lib/algorithms/taskSchedulerVisualizer';
import { buildAStarVisualizerSteps } from '@/lib/algorithms/aStarVisualizer';
import { buildRoadGraph } from '@/lib/graph/roadGraph';

// Algorithm Icons
import { AlgoMST } from '@/components/icons/algo/AlgoMST';
import { AlgoKnapsack } from '@/components/icons/algo/AlgoKnapsack';
import { AlgoScheduler } from '@/components/icons/algo/AlgoScheduler';
import { AlgoRoute } from '@/components/icons/algo/AlgoRoute';

import type { BarangayState } from '@/types';

// Map layer flags type
interface LayerFlags {
  flood: boolean;
  danger: boolean;
  mst: boolean;
  route: boolean;
}

export default function CoordinatorMapScreen() {
  const router = useRouter();
  const {
    activeOperation,
    reports,
    barangays,
    roads,
    trucks,
    runPrims,
    runKnapsack,
    runScheduler,
    runAStar,
  } = useOperationStore();
  const { signOut } = useAuthStore();
  const { syncQueueDepth, isOnline } = useSyncStore();

  const [panelExpanded, setPanelExpanded] = useState(false);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedBarangay, setSelectedBarangay] = useState<BarangayState | null>(null);

  // Algorithm Visualizer state
  const [visualizerVisible, setVisualizerVisible] = useState(false);
  const [vizTitle, setVizTitle] = useState('');
  const [vizDesc, setVizDesc] = useState('');
  const [vizIcon, setVizIcon] = useState<React.ReactNode>(null);
  const [vizSteps, setVizSteps] = useState<any[]>([]);
  const [vizApply, setVizApply] = useState<() => void>(() => {});

  // Map region & dimensions
  const [currentRegion, setCurrentRegion] = useState({
    latitude: 14.5995,
    longitude: 120.9842,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });
  const [dimensions, setDimensions] = useState({ width: 400, height: 600 });

  // Map layer toggles
  const [layers, setLayers] = useState<LayerFlags>({
    flood: true,
    danger: true,
    mst: true,
    route: true,
  });

  const toggleLayer = (key: keyof LayerFlags) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const initialRegion = {
    latitude: 14.5995,
    longitude: 120.9842,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  };

  // Coordinate projection helpers
  const normalizeLat = (lat: number) => {
    const minLat = currentRegion.latitude - currentRegion.latitudeDelta / 2;
    return dimensions.height - ((lat - minLat) / currentRegion.latitudeDelta) * dimensions.height;
  };

  const normalizeLng = (lng: number) => {
    const minLng = currentRegion.longitude - currentRegion.longitudeDelta / 2;
    return ((lng - minLng) / currentRegion.longitudeDelta) * dimensions.width;
  };

  // ── Algorithm handlers ────────────────────────────────────────────────────

  const handleOpenMST = () => {
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    const rootId = nodes[0]?.id ?? 'brgy-1';
    const steps = buildPrimsVisualizerSteps({ nodes, edges, rootId });
    setVizTitle("Prim's MST — Minimum Road Network");
    setVizDesc("Finds the minimum set of passable roads needed to keep every reachable barangay connected during the typhoon response.");
    setVizIcon(<AlgoMST size={32} color={Colors.accent} />);
    setVizSteps(steps);
    setVizApply(() => () => runPrims());
    setVisualizerVisible(true);
  };

  const handleOpenKnapsack = () => {
    const input = {
      trucks: trucks.map((t) => ({ id: t.id, capacityKg: t.capacityKg, capacityVol: t.capacityVol })),
      barangays: [...barangays.values()].map((b) => ({
        id: b.id,
        name: b.name,
        urgencyScore: b.urgencyScore,
        distanceCost: 5.0,
        suppliesNeeded: b.suppliesNeeded.map((s) => ({
          type: s,
          weightKg: 200,
          volumeL: 400,
          units: 50,
        })),
      })),
    };
    const steps = buildKnapsackVisualizerSteps(input);
    setVizTitle('Fractional Knapsack — Supply Allocator');
    setVizDesc('Greedily packs relief trucks by urgency ÷ distance ratio. Highest-urgency, closest barangays load first.');
    setVizIcon(<AlgoKnapsack size={32} color={Colors.accent} />);
    setVizSteps(steps);
    setVizApply(() => () => runKnapsack());
    setVisualizerVisible(true);
  };

  const handleOpenScheduler = () => {
    const now = Math.floor(Date.now() / 1000);
    const deployments = [...barangays.values()]
      .filter((b) => b.urgencyScore > 20)
      .map((b, i) => ({
        id: `dep-${b.id}`,
        barangayId: b.id,
        deadline: now + (i + 1) * 3600,
        priority: Math.min(5, Math.ceil(b.urgencyScore / 20)),
        estimatedDurationMin: 30 + i * 15,
      }));
    const input = { deployments, availableTrucks: Math.max(1, trucks.length) };
    const steps = buildSchedulerVisualizerSteps(input);
    setVizTitle('Earliest Deadline First — Task Scheduler');
    setVizDesc('Optimizes truck dispatch order so the maximum number of barangays receive relief before their situation worsens.');
    setVizIcon(<AlgoScheduler size={32} color={Colors.accent} />);
    setVizSteps(steps);
    setVizApply(() => () => runScheduler());
    setVisualizerVisible(true);
  };

  const handleOpenRoute = () => {
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    const graph = buildRoadGraph(edges);
    const coordinates = new Map(nodes.map((n) => [n.id, n.coordinate]));
    const nodeNames = new Map(nodes.map((n) => [n.id, n.name]));
    const sourceId = nodes[0]?.id ?? 'brgy-1';
    const targetId = selectedBarangay?.id ?? nodes[2]?.id ?? 'brgy-3';
    const steps = buildAStarVisualizerSteps({ graph, sourceId, targetId, coordinates }, nodeNames);
    setVizTitle(`A* Pathfinding — Route to ${nodeNames.get(targetId) ?? targetId}`);
    setVizDesc(`Finds the fastest passable route from the operations center to ${nodeNames.get(targetId) ?? targetId}, bypassing blocked and flooded roads.`);
    setVizIcon(<AlgoRoute size={32} color={Colors.accent} />);
    setVizSteps(steps);
    setVizApply(() => () => runAStar(targetId));
    setVisualizerVisible(true);
  };

  // ── Layer toggle buttons ──────────────────────────────────────────────────

  const LayerToggle = ({
    id,
    icon,
    active,
    onPress,
  }: {
    id: string;
    icon: React.ReactNode;
    active: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.layerBtn, active && styles.layerBtnActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {icon}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Top Bar ── */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <UIText weight="bold" size={20}>
            Bayan<UIText weight="bold" color={Colors.accent}>Aid</UIText>
          </UIText>
          <UIText size={11} color={Colors.textSecondary} numberOfLines={1}>
            {activeOperation?.name ?? 'No Active Operation'}
          </UIText>
        </View>

        <View style={styles.topCenter}>
          <SignalStrength size={18} color={Colors.danger} />
          <MonoText size={15} bold style={styles.signalText}>SIG 3</MonoText>
          <UIText size={11} color={Colors.textSecondary}>MANILA</UIText>
        </View>

        <View style={styles.topRight}>
          {/* Offline / Sync status */}
          {!isOnline
            ? <OfflineBadge size={22} color={Colors.danger} />
            : syncQueueDepth > 0
            ? <SyncPending size={22} color={Colors.accent} />
            : null
          }
          {/* Fleet nav */}
          <TouchableOpacity
            onPress={() => router.push('/(coordinator)/fleet')}
            style={styles.navIconBtn}
          >
            <FleetDashboard size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
          {/* Log nav */}
          <TouchableOpacity
            onPress={() => router.push('/(coordinator)/log')}
            style={styles.navIconBtn}
          >
            <LogIcon size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
          {/* Avatar */}
          <TouchableOpacity onPress={signOut} style={styles.avatar}>
            <MonoText size={13} bold color={Colors.bg}>OC</MonoText>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Map Canvas ── */}
      <View
        style={styles.mapContainer}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setDimensions({ width, height });
        }}
      >
        {Platform.OS !== 'web' ? (() => {
          const MapView = require('react-native-maps').default;
          return (
            <MapView
              style={StyleSheet.absoluteFill}
              initialRegion={initialRegion}
              customMapStyle={mapStyleDark}
              pitchEnabled={false}
              onRegionChange={setCurrentRegion}
            />
          );
        })() : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#1a2535' }]} />
        )}

        {/* Skia overlay */}
        <MapOverlay region={currentRegion} dimensions={dimensions} layers={layers} />

        {/* Invisible tap targets over barangay nodes */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {[...barangays.values()].map((b) => {
            const x = normalizeLng(b.coordinate.lng);
            const y = normalizeLat(b.coordinate.lat);
            if (x < -24 || x > dimensions.width + 24 || y < -24 || y > dimensions.height + 24) return null;
            return (
              <TouchableOpacity
                key={b.id}
                style={{
                  position: 'absolute',
                  left: x - 24,
                  top: y - 24,
                  width: 48,
                  height: 48,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => { setSelectedBarangay(b); setDetailVisible(true); }}
              />
            );
          })}
        </View>

        {/* Layer toggles — bottom-left of map */}
        <View style={styles.layerRow}>
          <LayerToggle
            id="flood"
            icon={<BarangayNode size={18} color={layers.flood ? Colors.info : Colors.muted} />}
            active={layers.flood}
            onPress={() => toggleLayer('flood')}
          />
          <LayerToggle
            id="danger"
            icon={<BarangayNode size={18} color={layers.danger ? Colors.danger : Colors.muted} />}
            active={layers.danger}
            onPress={() => toggleLayer('danger')}
          />
          <LayerToggle
            id="mst"
            icon={<MSTEdgeIndicator size={18} color={layers.mst ? Colors.mstEdge : Colors.muted} />}
            active={layers.mst}
            onPress={() => toggleLayer('mst')}
          />
          <LayerToggle
            id="route"
            icon={<RouteArrow size={18} color={layers.route ? Colors.activeRoute : Colors.muted} />}
            active={layers.route}
            onPress={() => toggleLayer('route')}
          />
        </View>
      </View>

      {/* ── FAB ── */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => router.push('/(captain)/report')}
      >
        <ReportSubmit size={24} color={Colors.bg} />
      </TouchableOpacity>

      {/* ── Bottom Floating Panel ── */}
      <View style={[styles.bottomPanel, panelExpanded && styles.bottomPanelExpanded]}>
        <TouchableOpacity
          style={styles.panelHeader}
          onPress={() => setPanelExpanded(!panelExpanded)}
          activeOpacity={0.7}
        >
          <View style={styles.handle} />
          <View style={styles.statStrip}>
            <View style={styles.stat}>
              <UIText size={11} color={Colors.textSecondary}>CRITICAL</UIText>
              <MonoText size={20} bold color={Colors.danger}>
                {[...barangays.values()].filter((b) => b.urgencyScore >= 85).length}
              </MonoText>
            </View>
            <View style={styles.stat}>
              <UIText size={11} color={Colors.textSecondary}>TRUCKS</UIText>
              <MonoText size={20} bold>
                {trucks.filter((t) => t.status === 'enroute').length}/{trucks.length}
              </MonoText>
            </View>
            <View style={styles.stat}>
              <UIText size={11} color={Colors.textSecondary}>REPORTS</UIText>
              <MonoText size={20} bold>{reports.length}</MonoText>
            </View>
          </View>
        </TouchableOpacity>

        {panelExpanded && (
          <ScrollView style={styles.panelContent} showsVerticalScrollIndicator={false}>
            <AlgorithmGrid
              onPressMST={handleOpenMST}
              onPressKnapsack={handleOpenKnapsack}
              onPressScheduler={handleOpenScheduler}
              onPressRoute={handleOpenRoute}
            />

            <UIText weight="bold" size={15} style={styles.feedTitle}>Recent Reports</UIText>
            {reports.length === 0 ? (
              <UIText size={13} color={Colors.textMuted} style={{ textAlign: 'center', marginTop: Spacing.md }}>
                No ground reports received yet.
              </UIText>
            ) : (
              reports.slice(0, 5).map((r) => {
                const b = barangays.get(r.barangayId);
                return (
                  <View key={r.id} style={styles.feedItem}>
                    <View style={styles.rowAlign}>
                      <BarangayNode size={16} color={Colors.textSecondary} />
                      <UIText size={13} style={{ marginLeft: Spacing.sm }}>{b?.name ?? r.barangayId}</UIText>
                    </View>
                    <MonoText size={11} color={Colors.textSecondary}>
                      {formatRelativeTime(r.submittedAt)}
                    </MonoText>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>

      {/* ── Sheets ── */}
      <BarangayDetailSheet
        visible={detailVisible}
        onClose={() => setDetailVisible(false)}
        barangay={selectedBarangay}
      />
      <AlgorithmVisualizer
        visible={visualizerVisible}
        onClose={() => setVisualizerVisible(false)}
        title={vizTitle}
        description={vizDesc}
        icon={vizIcon}
        steps={vizSteps}
        onApply={vizApply}
      />
    </SafeAreaView>
  );
}

const mapStyleDark = [
  { elementType: 'geometry', stylers: [{ color: '#1a2535' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#5d7a9c' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a2535' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#7fa3c4' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#243242' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2c4057' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0d1a28' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d5268' }] },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    zIndex: 10,
  },
  topLeft: { flex: 1 },
  topCenter: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  signalText: { color: Colors.danger, marginHorizontal: 2 },
  topRight: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  navIconBtn: {
    padding: 6,
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: { flex: 1 },
  layerRow: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: Spacing.lg,
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  layerBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layerBtnActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(232,184,75,0.1)',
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
  bottomPanelExpanded: { height: '65%' },
  panelHeader: {
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    minHeight: 72,
    justifyContent: 'center',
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
  stat: { alignItems: 'center' },
  panelContent: { flex: 1 },
  feedTitle: { marginTop: Spacing.xl, marginBottom: Spacing.md },
  feedItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  rowAlign: { flexDirection: 'row', alignItems: 'center' },
});
