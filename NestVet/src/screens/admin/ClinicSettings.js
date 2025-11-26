import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
const host = hostURI.replace('exp://', '').split(':')[0];
const API_URL = `http://${host}:3000/api`;

export default function ClinicSettings() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cname, setCname] = useState('');
  const [location, setLocation] = useState('');

  const clinicId = 1; // Admin's clinic ID

  useEffect(() => {
    loadClinicData();
  }, []);

  const loadClinicData = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(`${API_URL}/admin/clinic/${clinicId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (data.success) {
        setCname(data.clinic.cname);
        setLocation(data.clinic.location);
      } else {
        Alert.alert('Error', 'Failed to load clinic data');
      }
    } catch (error) {
      console.error('Load clinic error:', error);
      Alert.alert('Error', 'Failed to load clinic data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!cname.trim() || !location.trim()) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    setSaving(true);

    try {
      const token = await AsyncStorage.getItem('userToken');

      const response = await fetch(`${API_URL}/admin/clinic/${clinicId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cname: cname.trim(),
          location: location.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Clinic information updated successfully');
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      console.error('Update clinic error:', error);
      Alert.alert('Error', 'Failed to update clinic');
    } finally {
      setSaving(false);
    }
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={27} color="black" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Clinic Settings</Text>
          <View style={{ width: 27 }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.label}>Clinic Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter clinic name"
            value={cname}
            onChangeText={setCname}
          />

          <Text style={styles.label}>Location</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Enter clinic address"
            value={location}
            onChangeText={setLocation}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={24} color="#1976D2" />
            <Text style={styles.infoText}>
              Changes to clinic information will be visible to all clients
              immediately.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  label: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold',
    marginBottom: 10,
    marginTop: 15,
    color: '#000'
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top'
  },
  saveButton: {
    backgroundColor: '#DDB476',
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4
  },
  saveButtonDisabled: {
    opacity: 0.6
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  infoCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 15,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 30
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#1976D2',
    marginLeft: 10
  }
});