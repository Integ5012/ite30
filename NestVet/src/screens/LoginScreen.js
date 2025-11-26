import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
const host = hostURI.replace('exp://', '').split(':')[0];
const API_URL = `http://${host}:3000/api`;

const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Login API error:', error);
    throw error;
  }
};

export default function LoginScreen() {
  const [focusedInput, setFocusedInput] = useState(null);
  const [activeTab, setActiveTab] = useState("login");
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleLogin = async () => {
    // Validation
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    setLoading(true);

    try {
      const response = await login(email, password);

      if (response.success) {
        // Save user data and token
        await AsyncStorage.setItem('userToken', response.token);
        await AsyncStorage.setItem('userData', JSON.stringify(response.user));

        // Role-based navigation
        if (response.user.role === 'admin') {
          navigation.replace("AdminTabs");
        } else {
          navigation.replace("MainTabs");
        }
      } else {
        Alert.alert('Login Failed', response.message || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = () => {
    navigation.navigate("Signup");
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.topBarWrapper}>
          <SafeAreaView>
            <Image 
              source={require("../../assets/nestvet-mainlogo.png")}
            />
            <View style={styles.options}>
              <TouchableOpacity onPress={() => setActiveTab("login")} style={styles.optionItem}>
                <Text style={[styles.optionsText, activeTab === "login" && styles.activeText]}>Log In</Text>
                {activeTab === "login" && <View style={styles.activeLine} />}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setActiveTab("signup")} style={styles.optionItem}>
                <Text style={[styles.optionsText, activeTab === "signup" && styles.activeText]}>Sign Up</Text>
                {activeTab === "signup" && <View style={styles.activeLine} />}
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        <View style={[activeTab === "login" ? styles.form : styles.signupForm]}>
          {activeTab === "login" ? (
            <>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={[styles.input, focusedInput === "email" && styles.inputFocused]}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                onFocus={() => setFocusedInput("email")}
                onBlur={() => setFocusedInput(null)}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordContainer}>
                <TextInput
                  style={[styles.input, styles.passwordInput, focusedInput === "password" && styles.inputFocused]}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedInput("password")}
                  onBlur={() => setFocusedInput(null)}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Text style={styles.eyeIconText}>
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </Text>
                </TouchableOpacity>
              </View>
              
              <Text style={{
                fontSize: 15, 
                color: "#DDB476", 
                fontFamily: "LeagueSpartan-Regular"
              }}>Forgot Password?</Text>

              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleLogin}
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
                  }}>Log in</Text>
                )}
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.line}></View>
                <Text style={{fontSize: 15, textAlign: "center", fontFamily: "LeagueSpartan-Regular"}}>Or Login with</Text>
                <View style={styles.line}></View>
              </View>
              
              <View style={styles.altLogin}>
                <TouchableOpacity style={styles.altLoginBtn}>
                  <Image style={{width:20, height: 20}} source={require("../../assets/google.png")}/>
                  <Text style={{fontSize: 20, fontFamily: "LeagueSpartan-SemiBold"}}>Google</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.altLoginBtn}>
                  <Image style={{width:20, height: 20, borderRadius: 30}} source={require("../../assets/facebook.png")}/>
                  <Text style={{fontSize: 20, fontFamily: "LeagueSpartan-SemiBold"}}>Facebook</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.button} onPress={handleSignup}>
                <Text style={{color: "#FFF", fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center"}}>Sign up with email</Text>
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.line}></View>
                <Text style={{fontSize: 15, textAlign: "center", fontFamily: "LeagueSpartan-Regular"}}>Or sign up with</Text>
                <View style={styles.line}></View>
              </View>

              <TouchableOpacity style={styles.altSignupBtn}>
                <Image style={{width:20, height: 20}} source={require("../../assets/google.png")}/>
                <Text style={{fontSize: 20, fontFamily: "LeagueSpartan-SemiBold"}}>Continue with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.altSignupBtn}>
                <Image style={{width:20, height: 20, borderRadius: 30}} source={require("../../assets/facebook.png")}/>
                <Text style={{fontSize: 20, fontFamily: "LeagueSpartan-SemiBold"}}>Continue with Facebook</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
      <StatusBar style="auto" />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F2",
  },

  scrollContent: {
    flexGrow: 1,
  },

  topBarWrapper: {
    height: 350,
    width: "100%",
    backgroundColor: "#FFF",
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    shadowRadius: 5.84,
    elevation: 5,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
  },

  options: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },

  optionItem: {
    alignItems: "center",
    flex: 1,
  },

  optionsText: {
    fontFamily: "LeagueSpartan-SemiBold",
    fontSize: 23,
    padding: 10,
  },

  activeText: {
    color: "#DDB476",
  },

  activeLine: {
    marginTop: 5,
    height: 3,
    width: 120,
    backgroundColor: "#DDB476",
    borderRadius: 2,
  },

  form: {
    paddingVertical: 20,
    paddingHorizontal: 40,
    gap: 20,
    paddingBottom: 100,
  },

  signupForm: {
    paddingVertical: 20,
    paddingHorizontal: 40,
    gap: 20,
    paddingBottom: 100,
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
    paddingBottom: 2,
  },

  passwordContainer: {
    position: 'relative',
    width: '100%',
  },

  passwordInput: {
    paddingRight: 45,
  },

  eyeIcon: {
    position: 'absolute',
    right: 0,
    bottom: 8,
    padding: 5,
  },

  eyeIconText: {
    fontSize: 20,
  },

  inputFocused: {
    borderBottomColor: "#99bbffff",
  },

  button: {
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  line: {
    height: 2,
    width: 120,
    backgroundColor: "#c7c7c7ff",
  },

  altLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    paddingHorizontal: 20,
    gap: 20,
    width: "100%",
  },

  altLoginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    backgroundColor: "#c4c4c4ff",
    borderRadius: 30,
    paddingVertical: 20,
    width: "55%",
    gap: 10,
  },

  altSignupBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    backgroundColor: "#c4c4c4ff",
    borderRadius: 30,
    paddingVertical: 20,
    width: "100%",
    gap: 10,
  }
});