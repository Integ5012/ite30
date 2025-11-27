import { View, StyleSheet, TouchableOpacity, TextInput, Text, Alert, ActivityIndicator, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { register } from '../utils/api';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
const host = hostURI.replace('exp://', '').split(':')[0];
const API_URL = `http://${host}:3000/api`;

export default function Signup() {
  const navigation = useNavigation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Admin-specific fields
  const [userType, setUserType] = useState('client'); // 'client', 'admin-existing', 'admin-new'
  const [clinics, setClinics] = useState([]);
  const [selectedClinic, setSelectedClinic] = useState(null);
  const [showClinicModal, setShowClinicModal] = useState(false);
  
  // New clinic fields
  const [newClinicName, setNewClinicName] = useState('');
  const [newClinicLocation, setNewClinicLocation] = useState('');
  const [newClinicPhone, setNewClinicPhone] = useState('');

  useEffect(() => {
    loadClinics();
  }, []);

  const loadClinics = async () => {
    try {
      const response = await fetch(`${API_URL}/vetclinics`);
      const data = await response.json();
      if (data.success) {
        setClinics(data.clinics);
      }
    } catch (error) {
      console.error('Load clinics error:', error);
    }
  };

  const handleSignup = async () => {
    // Validation
    if (!firstName || !lastName || !email || !phoneNum || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (phoneNum.length !== 11 || !/^\d+$/.test(phoneNum)) {
      Alert.alert('Error', 'Phone number must be exactly 11 digits');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    // Admin validation
    if (userType === 'admin-existing' && !selectedClinic) {
      Alert.alert('Error', 'Please select a clinic');
      return;
    }

    if (userType === 'admin-new') {
      if (!newClinicName || !newClinicLocation) {
        Alert.alert('Error', 'Please fill in clinic name and location');
        return;
      }
    }

    setLoading(true);

    try {
      const signupData = {
        firstName,
        lastName,
        email,
        phoneNum,
        password,
        role: userType === 'client' ? 'client' : 'admin',
        ...(userType === 'admin-existing' && { clinicid: selectedClinic }),
        ...(userType === 'admin-new' && {
          newClinic: {
            name: newClinicName,
            location: newClinicLocation,
            phone: newClinicPhone
          }
        })
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData)
      });

      const data = await response.json();

      if (data.success) {
        if (userType === 'admin-existing') {
          Alert.alert(
            'Request Submitted', 
            'Your request to join this clinic has been submitted. You will be notified once approved by the clinic admin.',
            [{ text: 'OK', onPress: () => navigation.replace('Login') }]
          );
        } else if (userType === 'admin-new') {
          Alert.alert(
            'Clinic Registration Submitted',
            'Your clinic registration request has been submitted for approval. You will be notified once approved.',
            [{ text: 'OK', onPress: () => navigation.replace('Login') }]
          );
        } else {
          await AsyncStorage.setItem('userToken', data.token);
          await AsyncStorage.setItem('userData', JSON.stringify(data.user));
          Alert.alert('Success', 'Account created successfully!', [
            { text: 'OK', onPress: () => navigation.replace("MainTabs") }
          ]);
        }
      } else {
        Alert.alert('Signup Failed', data.message || 'Unable to create account');
      }
    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert('Error', 'Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Sign Up</Text>

        {/* User Type Selection */}
        <Text style={styles.label}>I am a:</Text>
        <View style={styles.userTypeContainer}>
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'client' && styles.userTypeButtonActive]}
            onPress={() => setUserType('client')}
          >
            <Text style={[styles.userTypeText, userType === 'client' && styles.userTypeTextActive]}>
              Pet Owner
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'admin-existing' && styles.userTypeButtonActive]}
            onPress={() => setUserType('admin-existing')}
          >
            <Text style={[styles.userTypeText, userType === 'admin-existing' && styles.userTypeTextActive]}>
              Clinic Staff
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.userTypeButton, userType === 'admin-new' && styles.userTypeButtonActive]}
            onPress={() => setUserType('admin-new')}
          >
            <Text style={[styles.userTypeText, userType === 'admin-new' && styles.userTypeTextActive]}>
              Clinic Owner
            </Text>
          </TouchableOpacity>
        </View>

        {/* Basic Info */}
        <View style={styles.name}>
          <View style={styles.nameContainer}>
            <Text style={styles.label}>First Name</Text>
            <TextInput 
              style={styles.input}
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First Name"
            />
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.label}>Last Name</Text>
            <TextInput 
              style={styles.input}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last Name"
            />
          </View>
        </View>

        <Text style={styles.label}>Email address</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Enter your email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Enter 11-digit phone number"
          value={phoneNum}
          onChangeText={setPhoneNum}
          keyboardType="phone-pad"
          maxLength={11}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Enter your password" 
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <Text style={styles.label}>Confirm password</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Confirm your password" 
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        {/* Clinic Selection for Existing Clinic Admin */}
        {userType === 'admin-existing' && (
          <>
            <Text style={styles.label}>Select Clinic</Text>
            <TouchableOpacity
              style={styles.clinicSelector}
              onPress={() => setShowClinicModal(true)}
            >
              <Text style={styles.clinicSelectorText}>
                {selectedClinic 
                  ? clinics.find(c => c.clinicid === selectedClinic)?.cname 
                  : 'Choose a clinic...'}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#666" />
            </TouchableOpacity>
            <Text style={styles.helperText}>
              Your request will need approval from existing clinic admins
            </Text>
          </>
        )}

        {/* New Clinic Registration */}
        {userType === 'admin-new' && (
          <>
            <Text style={styles.sectionTitle}>Clinic Information</Text>
            
            <Text style={styles.label}>Clinic Name</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter clinic name"
              value={newClinicName}
              onChangeText={setNewClinicName}
            />

            <Text style={styles.label}>Clinic Location</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter clinic address"
              value={newClinicLocation}
              onChangeText={setNewClinicLocation}
            />

            <Text style={styles.label}>Clinic Phone (Optional)</Text>
            <TextInput 
              style={styles.input} 
              placeholder="Enter clinic phone number"
              value={newClinicPhone}
              onChangeText={setNewClinicPhone}
              keyboardType="phone-pad"
            />

            <Text style={styles.helperText}>
              Your clinic registration will be reviewed by our team
            </Text>
          </>
        )}

        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.buttonText}>
              {userType === 'client' ? 'Create Account' : 'Submit Request'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Clinic Selection Modal */}
      <Modal
        visible={showClinicModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowClinicModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Clinic</Text>
              <TouchableOpacity onPress={() => setShowClinicModal(false)}>
                <Ionicons name="close" size={28} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.clinicList}>
              {clinics.map((clinic) => (
                <TouchableOpacity
                  key={clinic.clinicid}
                  style={[
                    styles.clinicItem,
                    selectedClinic === clinic.clinicid && styles.clinicItemSelected
                  ]}
                  onPress={() => {
                    setSelectedClinic(clinic.clinicid);
                    setShowClinicModal(false);
                  }}
                >
                  <Text style={styles.clinicName}>{clinic.cname}</Text>
                  <Text style={styles.clinicLocation}>{clinic.location}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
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
  scrollContent: {
    padding: 20,
    paddingBottom: 50
  },
  title: {
    fontSize: 50, 
    fontFamily: "LeagueSpartan-SemiBold", 
    textAlign: "center", 
    marginBottom: 25
  },
  userTypeContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20
  },
  userTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#DDB476',
    alignItems: 'center'
  },
  userTypeButtonActive: {
    backgroundColor: '#DDB476'
  },
  userTypeText: {
    fontSize: 13,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#DDB476',
    textAlign: 'center'
  },
  userTypeTextActive: {
    color: '#FFF'
  },
  sectionTitle: {
    fontSize: 24,
    fontFamily: 'LeagueSpartan-SemiBold',
    marginTop: 10,
    marginBottom: 15
  },
  name: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  nameContainer: {
    flex: 1,
    gap: 10,
  },
  label: {
    fontSize: 18,
    fontFamily: "LeagueSpartan-SemiBold",
    marginTop: 10
  },
  input: {
    fontFamily: "LeagueSpartan-Regular",
    fontSize: 18,
    borderBottomColor: "#6a6a6aff",
    borderBottomWidth: 2,
    paddingBottom: 8,
    paddingTop: 5
  },
  clinicSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#6a6a6aff',
    paddingVertical: 12,
    paddingTop: 5
  },
  clinicSelectorText: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#333'
  },
  helperText: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic'
  },
  button: {
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    marginTop: 30
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#FFF", 
    fontSize: 20, 
    fontFamily: "LeagueSpartan-SemiBold", 
    textAlign: "center"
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
    maxHeight: '70%'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: 'LeagueSpartan-SemiBold'
  },
  clinicList: {
    maxHeight: 400
  },
  clinicItem: {
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    marginBottom: 10
  },
  clinicItemSelected: {
    backgroundColor: '#DDB476'
  },
  clinicName: {
    fontSize: 18,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000'
  },
  clinicLocation: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666',
    marginTop: 3
  }
});