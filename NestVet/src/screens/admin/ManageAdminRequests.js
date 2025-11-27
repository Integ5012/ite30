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
  const [clinicId, setClinicId] = useState(null);

  const loadRequests = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userDataString = await AsyncStorage.getItem('userData');
      
      if (!userDataString || !token) {
        navigation.replace('Login');
        return;
      }

      const userData = JSON.parse(userDataString);
      const userClinicId = userData.clinicid;
      
      if (!userClinicId) {
        Alert.alert('Error', 'No clinic associated with your account');
        return;
      }
      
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

      if (!adminResponse.ok) {
        throw new Error(`HTTP ${adminResponse.status}`);
      }

      const adminData = await adminResponse.json();
      if (adminData.success) {
        setAdminRequests(adminData.requests || []);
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

  const confirmAdminAction = (requestId, status, name) => {
    Alert.alert(
      status === 'approved' ? 'Approve Veterinarian' : 'Reject Request',
      `Are you sure you want to ${status === 'approved' ? 'approve' : 'reject'} ${name} to join your clinic?`,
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
        <Text style={styles.headerTitle}>Pending Requests</Text>
        <View style={{ width: 27 }} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {adminRequests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome name="users" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No pending requests</Text>
            <Text style={styles.emptySubtext}>
              Veterinarians who request to join your clinic will appear here
            </Text>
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
                    Requested: {new Date(request.requested_at).toLocaleDateString()}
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
    fontSize: 20,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#999',
    marginTop: 20
  },
  emptySubtext: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#bbb',
    marginTop: 10,
    textAlign: 'center',
    paddingHorizontal: 40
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