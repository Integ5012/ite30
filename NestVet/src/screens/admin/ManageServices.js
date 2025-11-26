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

  const clinicId = 1; // Admin's clinic ID

  const loadServices = async () => {
    try {
      const response = await fetch(`${API_URL}/clinic/${clinicId}/services`);
      const data = await response.json();

      if (data.success) {
        setServices(data.services);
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
    if (!serviceName.trim()) {
      Alert.alert('Error', 'Service name is required');
      return;
    }

    setSaving(true);

    try {
      const token = await AsyncStorage.getItem('userToken');

      if (editMode) {
        // Update existing service
        const response = await fetch(
          `${API_URL}/admin/services/${currentService.serviceid}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              serviceName: serviceName.trim(),
              serviceDesc: serviceDesc.trim()
            })
          }
        );

        const data = await response.json();

        if (data.success) {
          Alert.alert('Success', 'Service updated successfully');
          setModalVisible(false);
          loadServices();
        } else {
          Alert.alert('Error', data.message);
        }
      } else {
        // Create new service
        const response = await fetch(`${API_URL}/admin/services`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            serviceName: serviceName.trim(),
            serviceDesc: serviceDesc.trim(),
            clinicid: clinicId
          })
        });

        const data = await response.json();

        if (data.success) {
          Alert.alert('Success', 'Service created successfully');
          setModalVisible(false);
          loadServices();
        } else {
          Alert.alert('Error', data.message);
        }
      }
    } catch (error) {
      console.error('Save service error:', error);
      Alert.alert('Error', 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (service) => {
    Alert.alert(
      'Delete Service',
      `Are you sure you want to delete "${service.serviceName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('userToken');

              const response = await fetch(
                `${API_URL}/admin/services/${service.serviceid}`,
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
                Alert.alert('Success', 'Service deleted successfully');
                loadServices();
              } else {
                Alert.alert('Error', data.message);
              }
            } catch (error) {
              console.error('Delete service error:', error);
              Alert.alert('Error', 'Failed to delete service');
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
                  style={styles.editButton}
                  onPress={() => openEditModal(service)}
                >
                  <FontAwesome name="edit" size={20} color="#1976D2" />
                </TouchableOpacity>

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

      {/* Add/Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editMode ? 'Edit Service' : 'Add Service'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Service Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Vaccination, Check-up"
              value={serviceName}
              onChangeText={setServiceName}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Brief description of the service"
              value={serviceDesc}
              onChangeText={setServiceDesc}
              multiline
              numberOfLines={4}
            />

            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {editMode ? 'Update Service' : 'Add Service'}
                </Text>
              )}
            </TouchableOpacity>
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
  }
});