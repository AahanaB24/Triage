import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

// Sample incident data
const initialIncidents = [
  {
    id: 'EMG-2025-001',
    type: 'Cardiac Arrest',
    severity: 'Critical',
    status: 'New',
    location: '1234 Main Street, Downtown',
    time: '2 minutes ago',
    color: '#EF4444',
  },
  {
    id: 'EMG-2025-002',
    type: 'Vehicle Collision',
    severity: 'High',
    status: 'Dispatched',
    location: 'Highway 101, Exit 45',
    time: '8 minutes ago',
    color: '#F59E0B',
  },
  {
    id: 'EMG-2025-003',
    type: 'Structure Fire',
    severity: 'Critical',
    status: 'Dispatched',
    location: '456 Oak Avenue, Residential Area',
    time: '15 minutes ago',
    color: '#EF4444',
  },
];

export default function FirstResponderDashboard({ navigation }: any) {
  const [incidents, setIncidents] = useState(initialIncidents);

  const handleIncidentPress = (incident: any) => {
    // Navigate to incident details
    navigation.navigate('IncidentDetail', { incident });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📡</Text>
          </View>
          <View style={styles.headerText}>
            <Text style={styles.title}>First Responder</Text>
            <Text style={styles.subtitle}>Dashboard</Text>
          </View>
        </View>
        <View style={styles.notificationBadge}>
          <Text style={styles.badgeText}>1</Text>
        </View>
      </View>
      
      <Text style={styles.centerText}>Emergency Operations Center</Text>

      {/* Active Incidents Section */}
      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Incidents</Text>
          <Text style={styles.incidentCount}>{incidents.length} active reports</Text>
        </View>

        <ScrollView 
          style={styles.incidentList}
          showsVerticalScrollIndicator={false}
        >
          {incidents.map((incident, index) => (
            <TouchableOpacity
              key={incident.id}
              style={styles.incidentCard}
              onPress={() => handleIncidentPress(incident)}
              activeOpacity={0.7}
            >
              {/* Badges */}
              <View style={styles.badgeRow}>
                <View style={[styles.badge, { backgroundColor: incident.color }]}>
                  <Text style={styles.badgeLabel}>{incident.severity}</Text>
                </View>
                <View style={[styles.badge, styles.statusBadge]}>
                  <Text style={styles.statusLabel}>{incident.status}</Text>
                </View>
              </View>

              {/* Incident Info */}
              <Text style={styles.incidentType}>{incident.type}</Text>
              <Text style={styles.incidentId}>{incident.id}</Text>

              {/* Location */}
              <View style={styles.infoRow}>
                <Text style={styles.locationIcon}>📍</Text>
                <Text style={styles.locationText}>{incident.location}</Text>
              </View>

              {/* Time */}
              <View style={styles.infoRow}>
                <Text style={styles.timeIcon}>🕐</Text>
                <Text style={styles.timeText}>{incident.time}</Text>
              </View>

              {/* Alert Icon */}
              {incident.severity === 'Critical' && (
                <View style={styles.alertIcon}>
                  <Text style={styles.alertEmoji}>🚨</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#1E40AF',
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  headerText: {
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  notificationBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  centerText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  incidentCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  incidentList: {
    flex: 1,
  },
  incidentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeLabel: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  statusBadge: {
    backgroundColor: '#8B5CF6',
  },
  statusLabel: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  incidentType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  incidentId: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  timeIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  alertIcon: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertEmoji: {
    fontSize: 20,
  },
});