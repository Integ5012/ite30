import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
const host = hostURI.replace('exp://', '').split(':')[0];
const API_URL = `http://${host}:3000/api`;

export default function ManageAppointments() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all'); // all, pending, accepted, declined

  const loadAppointments = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      // Assuming admin manages clinic ID 1
      const response = await fetch(`${API_URL}/admin/appointments?clinicid=1`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        setAppointments(data.appointments);
      }

    } catch (error) {
      console.error('Load appointments error:', error);
      Alert.alert('Error', 'Failed to load appointments');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadAppointments();
  };

  const updateAppointmentStatus = async (aptmtid, status) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(`${API_URL}/admin/appointments/${aptmtid}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', data.message);
        loadAppointments();
      } else {
        Alert.alert('Error', data.message);
      }

    } catch (error) {
      console.error('Update status error:', error);
      Alert.alert('Error', 'Failed to update appointment');
    }
  };

  const handleAccept = (aptmtid) => {
    Alert.alert(
      'Accept Appointment',
      'Are you sure you want to accept this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => updateAppointmentStatus(aptmtid, 'accepted')
        }
      ]
    );
  };

  const handleDecline = (aptmtid) => {
    Alert.alert(
      'Decline Appointment',
      'Are you sure you want to decline this appointment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: () => updateAppointmentStatus(aptmtid, 'declined')
        }
      ]
    );
  };

  const formatDateTime = (dateTimeString) => {
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#F57C00';
      case 'accepted':
        return '#388E3C';
      case 'declined':
        return '#D32F2F';
      case 'completed':
        return '#1976D2';
      default:
        return '#666';
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    if (filter === 'all') return true;
    return apt.status === filter;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DDB476" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={27} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Appointments</Text>
        <View style={{ width: 27 }} />
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'pending' && styles.filterTabActive]}
          onPress={() => setFilter('pending')}
        >
          <Text style={[styles.filterText, filter === 'pending' && styles.filterTextActive]}>
            Pending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'accepted' && styles.filterTabActive]}
          onPress={() => setFilter('accepted')}
        >
          <Text style={[styles.filterText, filter === 'accepted' && styles.filterTextActive]}>
            Accepted
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'declined' && styles.filterTabActive]}
          onPress={() => setFilter('declined')}
        >
          <Text style={[styles.filterText, filter === 'declined' && styles.filterTextActive]}>
            Declined
          </Text>
        </TouchableOpacity>
      </View>

      {/* Appointments List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredAppointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome name="calendar-times-o" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No appointments found</Text>
          </View>
        ) : (
          filteredAppointments.map((appointment) => (
            <View key={appointment.aptmtid} style={styles.appointmentCard}>
              {/* Status Badge */}
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(appointment.status) }
                ]}
              >
                <Text style={styles.statusText}>
                  {appointment.status.toUpperCase()}
                </Text>
              </View>

              {/* Client Info */}
              <View style={styles.infoRow}>
                <FontAwesome name="user" size={18} color="#666" />
                <Text style={styles.infoText}>
                  {appointment.fname} {appointment.lname}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <FontAwesome name="phone" size={18} color="#666" />
                <Text style={styles.infoText}>{appointment.phoneNum}</Text>
              </View>

              <View style={styles.divider} />

              {/* Pet Info */}
              <View style={styles.infoRow}>
                <FontAwesome name="paw" size={18} color="#666" />
                <Text style={styles.infoText}>
                  {appointment.pname} ({appointment.breed})
                </Text>
              </View>

              {/* Service */}
              <View style={styles.infoRow}>
                <FontAwesome name="stethoscope" size={18} color="#666" />
                <Text style={styles.infoText}>{appointment.serviceName}</Text>
              </View>

              {/* Date & Time */}
              <View style={styles.infoRow}>
                <FontAwesome name="calendar" size={18} color="#666" />
                <Text style={styles.infoText}>
                  {formatDateTime(appointment.aptmtDateAndTime)}
                </Text>
              </View>

              {/* Action Buttons */}
              {appointment.status === 'pending' && (
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => handleAccept(appointment.aptmtid)}
                  >
                    <FontAwesome name="check" size={18} color="#FFF" />
                    <Text style={styles.actionButtonText}>Accept</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.declineButton]}
                    onPress={() => handleDecline(appointment.aptmtid)}
                  >
                    <FontAwesome name="times" size={18} color="#FFF" />
                    <Text style={styles.actionButtonText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  backButton: {
    padding: 5
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 5
  },
  filterTabActive: {
    backgroundColor: '#DDB476'
  },
  filterText: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#666'
  },
  filterTextActive: {
    color: '#FFF'
  },
  scrollView: {
    flex: 1
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60
  },
  emptyText: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#999',
    marginTop: 20
  },
  appointmentCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 15
  },
  statusText: {
    color: '#FFF',
    fontSize: 12,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  infoText: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    marginLeft: 12,
    flex: 1,
    color: '#333'
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8
  },
  acceptButton: {
    backgroundColor: '#388E3C'
  },
  declineButton: {
    backgroundColor: '#D32F2F'
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'LeagueSpartan-SemiBold'
  }
});