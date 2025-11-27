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

export default function ManageAdminRequests() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adminRequests, setAdminRequests] = useState([]);
  const [clinicRequests, setClinicRequests] = useState([]);
  const [clinicId, setClinicId] = useState(null);
  const [activeTab, setActiveTab] = useState('admins'); 

  const loadRequests = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userDataString = await AsyncStorage.getItem('userData');
      
      if (!userDataString || !token) {
        navigation.replace('Login');
        return;
      }

      const userData = JSON.parse(userDataString);
      const userClinicId = userData.clinicid || 1;
      setClinicId(userClinicId);

      // Load admin requests for this clinic
      const adminResponse = await fetch(
        `${API_URL}/admin/clinic/${userClinicId}/pending-admins`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const adminData = await adminResponse.json();
      if (adminData.success) {
        setAdminRequests(adminData.requests || []);
      }

      // Load clinic registration requests (all pending)
      const clinicResponse = await fetch(
        `${API_URL}/admin/pending-clinic-registrations`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const clinicData = await clinicResponse.json();
      if (clinicData.success) {
        setClinicRequests(clinicData.requests || []);
      }

    } catch (error) {
      console.error('Load requests error:', error);
      Alert.alert('Error', 'Failed to load requests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadRequests();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const handleAdminRequest = async (requestId, status) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(
        `${API_URL}/admin/clinic-admin-request/${requestId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', data.message);
        loadRequests();
      } else {
        Alert.alert('Error', data.message);
      }

    } catch (error) {
      console.error('Update admin request error:', error);
      Alert.alert('Error', 'Failed to update request');
    }
  };

  const handleClinicRequest = async (requestId, status) => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(
        `${API_URL}/admin/clinic-registration/${requestId}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', data.message);
        loadRequests();
      } else {
        Alert.alert('Error', data.message);
      }

    } catch (error) {
      console.error('Update clinic request error:', error);
      Alert.alert('Error', 'Failed to update request');
    }
  };

  const confirmAdminAction = (requestId, status, name) => {
    Alert.alert(
      status === 'approved' ? 'Approve Admin' : 'Reject Admin',
      `Are you sure you want to ${status === 'approved' ? 'approve' : 'reject'} ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: status === 'approved' ? 'Approve' : 'Reject',
          style: status === 'approved' ? 'default' : 'destructive',
          onPress: () => handleAdminRequest(requestId, status)
        }
      ]
    );
  };

  const confirmClinicAction = (requestId, status, clinicName) => {
    Alert.alert(
      status === 'approved' ? 'Approve Clinic' : 'Reject Clinic',
      `Are you sure you want to ${status === 'approved' ? 'approve' : 'reject'} "${clinicName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: status === 'approved' ? 'Approve' : 'Reject',
          style: status === 'approved' ? 'default' : 'destructive',
          onPress: () => handleClinicRequest(requestId, status)
        }
      ]
    );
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
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={27} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pending Requests</Text>
        <View style={{ width: 27 }} />
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'admins' && styles.tabActive]}
          onPress={() => setActiveTab('admins')}
        >
          <Text style={[styles.tabText, activeTab === 'admins' && styles.tabTextActive]}>
            Admin Requests ({adminRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'clinics' && styles.tabActive]}
          onPress={() => setActiveTab('clinics')}
        >
          <Text style={[styles.tabText, activeTab === 'clinics' && styles.tabTextActive]}>
            Clinic Requests ({clinicRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === 'admins' ? (
          <>
            {adminRequests.length === 0 ? (
              <View style={styles.emptyContainer}>
                <FontAwesome name="users" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No pending admin requests</Text>
              </View>
            ) : (
              adminRequests.map((request) => (
                <View key={request.id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <FontAwesome name="user-md" size={24} color="#DDB476" />
                    <Text style={styles.requestName}>
                      {request.fname} {request.lname}
                    </Text>
                  </View>

                  <View style={styles.requestInfo}>
                    <View style={styles.infoRow}>
                      <FontAwesome name="envelope" size={16} color="#666" />
                      <Text style={styles.infoText}>{request.email}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <FontAwesome name="phone" size={16} color="#666" />
                      <Text style={styles.infoText}>{request.phoneNum}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <FontAwesome name="clock-o" size={16} color="#666" />
                      <Text style={styles.infoText}>
                        {new Date(request.requested_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={() => confirmAdminAction(
                        request.id, 
                        'approved', 
                        `${request.fname} ${request.lname}`
                      )}
                    >
                      <FontAwesome name="check" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Approve</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => confirmAdminAction(
                        request.id, 
                        'rejected', 
                        `${request.fname} ${request.lname}`
                      )}
                    >
                      <FontAwesome name="times" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        ) : (
          <>
            {clinicRequests.length === 0 ? (
              <View style={styles.emptyContainer}>
                <FontAwesome name="hospital-o" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No pending clinic requests</Text>
              </View>
            ) : (
              clinicRequests.map((request) => (
                <View key={request.request_id} style={styles.requestCard}>
                  <View style={styles.requestHeader}>
                    <FontAwesome name="hospital-o" size={24} color="#DDB476" />
                    <Text style={styles.requestName}>
                      {request.clinic_name}
                    </Text>
                  </View>

                  <View style={styles.requestInfo}>
                    <View style={styles.infoRow}>
                      <FontAwesome name="map-marker" size={16} color="#666" />
                      <Text style={styles.infoText}>{request.clinic_location}</Text>
                    </View>
                    {request.clinic_phone && (
                      <View style={styles.infoRow}>
                        <FontAwesome name="phone" size={16} color="#666" />
                        <Text style={styles.infoText}>{request.clinic_phone}</Text>
                      </View>
                    )}
                    <View style={styles.divider} />
                    <Text style={styles.ownerLabel}>Requested by:</Text>
                    <View style={styles.infoRow}>
                      <FontAwesome name="user" size={16} color="#666" />
                      <Text style={styles.infoText}>
                        {request.fname} {request.lname}
                      </Text>
                    </View>
                    <View style={styles.infoRow}>
                      <FontAwesome name="envelope" size={16} color="#666" />
                      <Text style={styles.infoText}>{request.email}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <FontAwesome name="clock-o" size={16} color="#666" />
                      <Text style={styles.infoText}>
                        {new Date(request.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={() => confirmClinicAction(
                        request.request_id, 
                        'approved', 
                        request.clinic_name
                      )}
                    >
                      <FontAwesome name="check" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Approve</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => confirmClinicAction(
                        request.request_id, 
                        'rejected', 
                        request.clinic_name
                      )}
                    >
                      <FontAwesome name="times" size={18} color="#FFF" />
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 5,
    backgroundColor: '#F5F5F5'
  },
  tabActive: {
    backgroundColor: '#DDB476'
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#666'
  },
  tabTextActive: {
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
  requestCard: {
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
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 12
  },
  requestName: {
    fontSize: 20,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000',
    flex: 1
  },
  requestInfo: {
    marginBottom: 15
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10
  },
  infoText: {
    fontSize: 15,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    flex: 1
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12
  },
  ownerLabel: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000',
    marginBottom: 8
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10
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
  approveButton: {
    backgroundColor: '#388E3C'
  },
  rejectButton: {
    backgroundColor: '#D32F2F'
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'LeagueSpartan-SemiBold'
  }
});