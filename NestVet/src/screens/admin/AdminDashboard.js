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

export default function AdminDashboard() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    declined: 0
  });
  const [user, setUser] = useState(null);
  const [clinicId, setClinicId] = useState(null);

  const loadData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      const token = await AsyncStorage.getItem('userToken');

      if (!userDataString || !token) {
        navigation.replace('Login');
        return;
      }

      const userData = JSON.parse(userDataString);
      setUser(userData);

      // For this example, we'll assume admin manages clinic ID 1
      // In production, you'd link admin to their clinic in the database
      const adminClinicId = 1;
      setClinicId(adminClinicId);

      // Fetch stats
      const response = await fetch(`${API_URL}/admin/stats?clinicid=${adminClinicId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        setStats(data.stats);
      }

    } catch (error) {
      console.error('Load data error:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
    navigation.replace('Login');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DDB476" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Admin Dashboard</Text>
            <Text style={styles.subGreeting}>
              Welcome, {user?.firstName || 'Admin'}!
            </Text>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={28} color="#666" />
          </TouchableOpacity>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
            <FontAwesome name="calendar-check-o" size={32} color="#1976D2" />
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Appointments</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FFF3E0' }]}>
            <FontAwesome name="clock-o" size={32} color="#F57C00" />
            <Text style={styles.statNumber}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
            <FontAwesome name="check-circle" size={32} color="#388E3C" />
            <Text style={styles.statNumber}>{stats.accepted}</Text>
            <Text style={styles.statLabel}>Accepted</Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: '#FFEBEE' }]}>
            <FontAwesome name="times-circle" size={32} color="#D32F2F" />
            <Text style={styles.statNumber}>{stats.declined}</Text>
            <Text style={styles.statLabel}>Declined</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('ManageAdminRequests')}
        >
          <View style={styles.actionIconContainer}>
            <FontAwesome name="user-plus" size={24} color="#FFF" />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Pending Requests</Text>
            <Text style={styles.actionSubtitle}>
              Approve veterinarians and new clinics
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('ManageAppointments')}
        >
          <View style={styles.actionIconContainer}>
            <FontAwesome name="calendar" size={24} color="#FFF" />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Manage Appointments</Text>
            <Text style={styles.actionSubtitle}>
              View and update appointment status
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('ManageServices')}
        >
          <View style={styles.actionIconContainer}>
            <FontAwesome name="stethoscope" size={24} color="#FFF" />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Manage Services</Text>
            <Text style={styles.actionSubtitle}>
              Add, edit, or remove clinic services
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('ClinicSettings')}
        >
          <View style={styles.actionIconContainer}>
            <FontAwesome name="hospital-o" size={24} color="#FFF" />
          </View>
          <View style={styles.actionTextContainer}>
            <Text style={styles.actionTitle}>Clinic Settings</Text>
            <Text style={styles.actionSubtitle}>
              Update clinic information
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>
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
    alignItems: 'center',
    backgroundColor: '#F2F2F2'
  },
  scrollContent: {
    padding: 20,
    paddingBottom: "35%",
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30
  },
  greeting: {
    fontSize: 28,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000'
  },
  subGreeting: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 5
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30
  },
  statCard: {
    width: '48%',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  statNumber: {
    fontSize: 32,
    fontFamily: 'LeagueSpartan-SemiBold',
    marginTop: 10,
    color: '#000'
  },
  statLabel: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 5,
    textAlign: 'center'
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: 'LeagueSpartan-SemiBold',
    marginBottom: 15,
    color: '#000'
  },
  actionButton: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  actionIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#DDB476',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  actionTextContainer: {
    flex: 1
  },
  actionTitle: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000'
  },
  actionSubtitle: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 3
  }
});