import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
} from 'react-native';

export default function IncidentDetailScreen({ route, navigation }: any) {
  // In a real app, you'd get this data from route.params
  const incident = {
    id: 'EMG-2025-001',
    type: 'Cardiac Arrest',
    severity: 'Critical',
    status: 'New',
    location: {
      address: '1234 Main Street, Downtown',
      coordinates: '40.7128, -74.006',
    },
    reportedBy: 'John Smith',
    time: '2 minutes ago',
    aiConfidence: 94,
    detectedConditions: [
      'Unconscious person',
      'No visible breathing',
      'Possible cardiac arrest',
    ],
    recommendedActions: [
      'Dispatch ALS ambulance immediately',
      'Alert nearest defibrillator location',
      'Contact cardiac team on standby',
    ],
    scenePhoto: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?w=800',
  };

  const relatedIncidents = [
    {
      id: 'EMG-2025-003',
      type: 'Structure Fire',
      time: '15 minutes ago',
      location: '456 Oak Avenue, Residential Area',
      severity: 'Critical',
      status: 'Dispatched',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with badges */}
        <View style={styles.header}>
          <View style={styles.badgeRow}>
            <View style={styles.criticalBadge}>
              <Text style={styles.badgeText}>Critical</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.badgeText}>Dispatched</Text>
            </View>
          </View>

          <Text style={styles.incidentTitle}>{incident.type}</Text>
          <Text style={styles.incidentId}>{incident.id}</Text>

          <View style={styles.locationRow}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.locationText}>{incident.location.address}</Text>
          </View>

          <View style={styles.timeRow}>
            <Text style={styles.icon}>🕐</Text>
            <Text style={styles.timeText}>{incident.time}</Text>
          </View>

          {/* Dispatch Button */}
          <TouchableOpacity style={styles.dispatchButton}>
            <Text style={styles.dispatchIcon}>🚨</Text>
            <Text style={styles.dispatchText}>Dispatch Unit</Text>
          </TouchableOpacity>
        </View>

        {/* Scene Photo Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.photoIcon}>📷</Text>
            <Text style={styles.sectionTitle}>Scene Photo</Text>
          </View>
          <Image
            source={{ uri: incident.scenePhoto }}
            style={styles.scenePhoto}
            resizeMode="cover"
          />
        </View>

        {/* Location Details Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.sectionTitle}>Location Details</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Address</Text>
            <Text style={styles.detailValue}>{incident.location.address}</Text>

            <Text style={[styles.detailLabel, styles.marginTop]}>Coordinates</Text>
            <Text style={styles.detailValue}>{incident.location.coordinates}</Text>

            <Text style={[styles.detailLabel, styles.marginTop]}>Reported By</Text>
            <View style={styles.reporterRow}>
              <Text style={styles.personIcon}>👤</Text>
              <Text style={styles.detailValue}>{incident.reportedBy}</Text>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionIcon}>🧭</Text>
                <Text style={styles.actionText}>Navigate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionIcon}>📞</Text>
                <Text style={styles.actionText}>Call Reporter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* AI Analysis Section */}
        <View style={styles.section}>
          <View style={styles.aiHeader}>
            <Text style={styles.aiIcon}>ⓘ</Text>
            <Text style={styles.sectionTitle}>AI Analysis</Text>
            <View style={styles.confidenceBadge}>
              <Text style={styles.confidenceText}>{incident.aiConfidence}% Confidence</Text>
            </View>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.subsectionTitle}>Detected Conditions</Text>
            {incident.detectedConditions.map((condition, index) => (
              <View key={index} style={styles.conditionRow}>
                <Text style={styles.warningIcon}>⚠️</Text>
                <Text style={styles.conditionText}>{condition}</Text>
              </View>
            ))}

            <Text style={[styles.subsectionTitle, styles.marginTop]}>
              Recommended Actions
            </Text>
            {incident.recommendedActions.map((action, index) => (
              <View key={index} style={styles.actionRow}>
                <Text style={styles.checkIcon}>✅</Text>
                <Text style={styles.actionItemText}>{action}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Related Incidents Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Related Incidents Nearby</Text>
          {relatedIncidents.map((related) => (
            <TouchableOpacity key={related.id} style={styles.relatedCard}>
              <View style={styles.relatedHeader}>
                <View style={styles.relatedBadges}>
                  <View style={styles.criticalBadge}>
                    <Text style={styles.smallBadgeText}>{related.severity}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Text style={styles.smallBadgeText}>{related.status}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.relatedType}>{related.type}</Text>
              <Text style={styles.relatedId}>{related.id}</Text>
              <View style={styles.relatedInfo}>
                <Text style={styles.smallIcon}>📍</Text>
                <Text style={styles.relatedLocation}>{related.location}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  criticalBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusBadge: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  smallBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  incidentTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  incidentId: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  timeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  dispatchButton: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 8,
    marginTop: 8,
  },
  dispatchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  dispatchText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  photoIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  scenePhoto: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  detailCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
  marginTop: {
    marginTop: 12,
  },
  reporterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  personIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  actionIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  actionText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  confidenceBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  confidenceText: {
    color: '#1E40AF',
    fontSize: 12,
    fontWeight: '600',
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  conditionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  conditionText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  checkIcon: {
    fontSize: 16,
    marginRight: 8,
    marginTop: 2,
  },
  actionItemText: {
    fontSize: 14,
    color: '#059669',
    flex: 1,
    fontWeight: '500',
  },
  relatedCard: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  relatedHeader: {
    marginBottom: 8,
  },
  relatedBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  relatedType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  relatedId: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  relatedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  relatedLocation: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
  bottomPadding: {
    height: 40,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  backIcon: {
    fontSize: 24,
    color: '#111827',
  },
});