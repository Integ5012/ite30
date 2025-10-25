import { View, StyleSheet, TouchableOpacity, TextInput, Text, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { register } from '../utils/api';

export default function Signup() {
  const navigation = useNavigation();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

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

    setLoading(true);

    try {
      const response = await register({
        firstName,
        lastName,
        email,
        phoneNum,
        password
      });

      if (response.success) {
        // Save user data and token
        await AsyncStorage.setItem('userToken', response.token);
        await AsyncStorage.setItem('userData', JSON.stringify(response.user));

        Alert.alert('Success', 'Account created successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.replace("MainTabs")
          }
        ]);
      } else {
        Alert.alert('Signup Failed', response.message || 'Unable to create account');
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
      <Text style={{
        fontSize: 50, 
        fontFamily: "LeagueSpartan-SemiBold", 
        textAlign: "center", 
        marginBottom: 35
      }}>Sign Up</Text>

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

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleSignup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={{
            color: "#FFF", 
            fontSize: 20, 
            fontFamily: "LeagueSpartan-SemiBold", 
            textAlign: "center"
          }}>Create Account</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 40,
    gap: 20,
    justifyContent: "center"
  },
  name: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  nameContainer: {
    flex: 1,
    gap: 20,
  },
  label: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold"
  },
  input: {
    fontFamily: "LeagueSpartan-Regular",
    fontSize: 20,
    borderBottomColor: "#6a6a6aff",
    borderBottomWidth: 2,
    paddingBottom: 2
  },
  button: {
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  }
});