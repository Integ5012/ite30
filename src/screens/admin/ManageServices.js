import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
const host = hostURI.replace('exp://', '').split(':')[0];
const API_URL = `http://${host}:3000/api`;

export default function ManageServices() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentService, setCurrentService] = useState(null);
  const [serviceName, setServiceName] = useState('');
  const [serviceDesc, setServiceDesc] = useState('');
  const [saving, setSaving] = useState(false);
  const [availableServices, setAvailableServices] = useState([]);

  const clinicId = 1; // Admin's clinic ID

  // Update loadServices function
  const loadServices = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      
      // Load services already added to this clinic
      const response = await fetch(`${API_URL}/clinic/${clinicId}/services`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        setServices(data.services);
      }

      // Load available services for selection
      const availableResponse = await fetch(
        `${API_URL}/admin/available-services?clinicid=${clinicId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );
      const availableData = await availableResponse.json();
      
      if (availableData.success) {
        setAvailableServices(availableData.services);
      }
    } catch (error) {
      console.error('Load services error:', error);
      Alert.alert('Error', 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [])
  );

  const openAddModal = () => {
    setEditMode(false);
    setCurrentService(null);
    setServiceName('');
    setServiceDesc('');
    setModalVisible(true);
  };
  const openEditModal = (service) => {
    setEditMode(true);
    setCurrentService(service);
    setServiceName(service.serviceName);
    setServiceDesc(service.serviceDesc || '');
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!serviceName) {
      Alert.alert('Error', 'Please select a service');
      return;
    }

    setSaving(true);

    try {
      const token = await AsyncStorage.getItem('userToken');

      // Find the selected service ID from availableServices
      const selectedService = availableServices.find(s => s.serviceName === serviceName);
      
      if (!selectedService) {
        Alert.alert('Error', 'Invalid service selection');
        return;
      }

      // Add service to clinic
      const response = await fetch(`${API_URL}/admin/services`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          serviceid: selectedService.serviceid,
          clinicid: clinicId
        })
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Service added to your clinic successfully');
        setModalVisible(false);
        loadServices();
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      console.error('Add service error:', error);
      Alert.alert('Error', 'Failed to add service');
    } finally {
      setSaving(false);
    }
  };


  const handleDelete = (service) => {
    Alert.alert(
      'Remove Service',
      `Remove "${service.serviceName}" from your clinic?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');

              const response = await fetch(
                `${API_URL}/admin/services/${service.serviceid}?clinicid=${clinicId}`,
                {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                  }
                }
              );

              const data = await response.json();

              if (data.success) {
                Alert.alert('Success', 'Service removed from your clinic');
                loadServices();
              } else {
                Alert.alert('Error', data.message);
              }
            } catch (error) {
              console.error('Remove service error:', error);
              Alert.alert('Error', 'Failed to remove service');
            }
          }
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
        <Text style={styles.headerTitle}>Manage Services</Text>
        <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
          <Ionicons name="add" size={27} color="#DDB476" />
        </TouchableOpacity>
      </View>

      {/* Services List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {services.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome name="list" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No services yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to add a service
            </Text>
          </View>
        ) : (
          services.map((service) => (
            <View key={service.serviceid} style={styles.serviceCard}>
              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.serviceName}</Text>
                {service.serviceDesc && (
                  <Text style={styles.serviceDesc}>{service.serviceDesc}</Text>
                )}
              </View>

              <View style={styles.serviceActions}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(service)}
                >
                  <FontAwesome name="trash" size={20} color="#D32F2F" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Service to Clinic</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Select Service *</Text>
            <View style={styles.pickerContainer}>
              {availableServices.length === 0 ? (
                <Text style={styles.noServicesText}>
                  All available services have been added to your clinic
                </Text>
              ) : (
                availableServices.map((service) => (
                  <TouchableOpacity
                    key={service.serviceid}
                    style={[
                      styles.serviceOption,
                      serviceName === service.serviceName && styles.serviceOptionSelected
                    ]}
                    onPress={() => {
                      setServiceName(service.serviceName);
                      setServiceDesc(service.description || '');
                    }}
                  >
                    <View style={styles.radioCircle}>
                      {serviceName === service.serviceName && (
                        <View style={styles.radioCircleSelected} />
                      )}
                    </View>
                    <View style={styles.serviceOptionText}>
                      <Text style={styles.serviceOptionName}>{service.serviceName}</Text>
                      {service.description && (
                        <Text style={styles.serviceOptionDesc}>{service.description}</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>

            {availableServices.length > 0 && (
              <TouchableOpacity
                style={[styles.saveButton, (saving || !serviceName) && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving || !serviceName}
              >
                {saving ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Add to My Clinic</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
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
  addButton: {
    padding: 5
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
    color: '#999',
    marginTop: 10
  },
  serviceCard: {
    backgroundColor: '#FFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3
  },
  serviceInfo: {
    flex: 1,
    marginRight: 15
  },
  serviceName: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000',
    marginBottom: 5
  },
  serviceDesc: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666'
  },
  serviceActions: {
    flexDirection: 'row',
    gap: 10
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center'
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  label: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold',
    marginBottom: 10,
    marginTop: 10
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    borderWidth: 1,
    borderColor: '#E0E0E0'
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top'
  },
  saveButton: {
    backgroundColor: '#DDB476',
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 25
  },
  saveButtonDisabled: {
    opacity: 0.6
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  pickerContainer: {
    maxHeight: 400,
    marginBottom: 20
  },
  serviceOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  serviceOptionSelected: {
    backgroundColor: '#FFF3E0',
    borderColor: '#DDB476'
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#DDB476',
    marginRight: 12,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center'
  },
  radioCircleSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#DDB476'
  },
  serviceOptionText: {
    flex: 1
  },
  serviceOptionName: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000'
  },
  serviceOptionDesc: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 3
  },
  noServicesText: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    textAlign: 'center',
    padding: 20
  }
});