import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  ImageBackground, 
  KeyboardAvoidingView, 
  Platform, 
  Keyboard, 
  Alert, 
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserProfile, updateUserProfile } from '../utils/api';
import { FontAwesome } from '@expo/vector-icons'; // <-- THIS IS THE MISSING IMPORT

export default function Profile(){
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const navigation = useNavigation();

  // State for user data
  const [user, setUser] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [pets, setPets] = useState([]);

  // State for loading
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load user data on screen focus
  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        setLoading(true);
        try {
          const jsonValue = await AsyncStorage.getItem('userData');
          if (jsonValue) {
            const storedUser = JSON.parse(jsonValue);
            
            // Fetch the most up-to-date profile from API
            const profileData = await getUserProfile(storedUser.userid);
            
            if (profileData.success) {
              const fetchedUser = profileData.user;
              setUser(fetchedUser);
              setFirstName(fetchedUser.firstName);
              setLastName(fetchedUser.lastName);
              setEmail(fetchedUser.email);
              setPhoneNum(fetchedUser.phoneNum);
              setPets(profileData.pets || []);
            }
          } else {
            navigation.replace("Login"); // Not logged in
          }
        } catch (e) {
          console.error("Failed to load user data", e);
        } finally {
          setLoading(false);
        }
      };
      loadUserData();
    }, [])
  );
  
  // Logout function
  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
    navigation.replace("Login");
  };

  // --- NEW: Update Profile Function ---
  const handleUpdateProfile = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const userData = { firstName, lastName, phoneNum };
      const response = await updateUserProfile(user.userid, userData);

      if (response.success) {
        Alert.alert("Success", "Profile updated successfully!");
        
        // IMPORTANT: Update the user data in AsyncStorage
        const updatedUser = { ...user, firstName, lastName, phoneNum, email };
        setUser(updatedUser);
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));
      } else {
        Alert.alert("Update Failed", response.message || "Could not update profile.");
      }
    } catch (e) {
      console.error("Update error:", e);
      Alert.alert("Error", "An error occurred.");
    } finally {
      setSaving(false);
    }
  };

  // Keyboard listener
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => setKeyboardHeight(e.endCoordinates.height));
    const hideSub = Keyboard.addListener("keyboardDidHide", () => setKeyboardHeight(0));
    return() => { showSub.remove(); hideSub.remove(); }
  }, []);

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#DDB476" />
      </View>
    );
  }

  return(
    <SafeAreaView style={{flex: 1}}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardHeight}>
          <ScrollView contentContainerStyle={styles.mainContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.headerTitle}>Your Profile</Text>
            <View style={styles.picWrapper}>
              <ImageBackground style={styles.profilePic} source={require("../../assets/profilepic.jpg")}></ImageBackground>
            </View>
            
            <Text style={styles.userName}>{firstName} {lastName}</Text>
            
            <Text style={styles.label}>First Name</Text>
            <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />

            <Text style={styles.label}>Last Name</Text>
            <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />

            <Text style={styles.label}>Email address</Text>
            <TextInput 
              style={[styles.input, styles.inputDisabled]} 
              value={email} 
              editable={false} // Don't allow email editing
            />

            <Text style={styles.label}>Contact Number</Text>
            <TextInput 
              style={styles.input} 
              value={phoneNum} 
              onChangeText={setPhoneNum}
              keyboardType="phone-pad"
            />

            {/* --- NEW: Save Button --- */}
            <TouchableOpacity 
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]} 
              onPress={handleUpdateProfile}
              disabled={saving}
            >
              <Text style={styles.btnText}>
                {saving ? "Saving..." : "Save Changes"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Pets</Text>
            
            <TouchableOpacity
              style={styles.addPetBtn}
              // --- THIS IS THE FIX ---
              onPress={() => navigation.navigate("Home", { screen: "AddPet" })}
              // ---
            >
              <FontAwesome name="plus-square-o" size={24} color="#333"/>
              <Text style={styles.addPetBtnText}>Add a new pet</Text>
            </TouchableOpacity>
            
            {/* --- Dynamic Pet List --- */}
            {pets.length > 0 ? pets.map(pet => (
              <TouchableOpacity key={pet.petid} style={styles.petCard}>
                <Image resizeMode="stretch" style={styles.petImage} source={require("../../assets/ronald.png")} />
                <View>
                  <Text style={styles.petName}>{pet.pname}</Text>
                  <Text style={styles.petBreed}>{pet.breed} ({pet.species})</Text>
                </View>
              </TouchableOpacity>
            )) : (
              <Text style={styles.petBreed}>No pets added yet.</Text>
            )}

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={styles.btnText}>Log Out</Text>
            </TouchableOpacity>
          </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  mainContainer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 100, gap: 20 },
  headerTitle: { fontSize: 25, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center" },
  picWrapper: { width: 210, height: 210, borderRadius: 105, borderWidth: 5, borderColor: "#FFF", alignItems: "center", justifyContent: "center", overflow: "hidden", alignSelf: "center", shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  profilePic: { width: 200, height: 200, borderRadius: 100, overflow: "hidden" },
  userName: { fontSize: 30, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center" },
  label: { fontSize: 20, fontFamily: "LeagueSpartan-SemiBold" },
  input: { backgroundColor: "#dededeff", padding: 10, borderRadius: 10, height: 50, fontSize: 20, fontFamily: "LeagueSpartan-Regular", borderWidth: 2, borderColor: "#c0c0c0ff" },
  inputDisabled: { backgroundColor: "#f0f0f0", color: "#888" },
  petCard: { backgroundColor: "#dededeff", padding: 20, flexDirection: "row", borderRadius: 10, borderWidth: 2, borderColor: "#c0c0c0ff", gap: 20, alignItems: 'center' },
  petImage: { width: 80, height: 80, borderRadius: 10, borderWidth: 3, borderColor: "#ffffffff" },
  petName: { fontSize: 20, fontFamily: "LeagueSpartan-SemiBold" },
  petBreed: { fontSize: 15, fontFamily: "LeagueSpartan-Regular" },
  addPetBtn: {
    backgroundColor: "#e0e0e0",
    padding: 15,
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#c0c0c0ff",
    borderStyle: 'dashed',
    gap: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  addPetBtnText: {
    fontSize: 18,
    fontFamily: "LeagueSpartan-SemiBold",
    color: "#333",
  },
  saveBtn: { backgroundColor: "#DDB476", padding: 20, borderRadius: 30, borderWidth: 3, borderColor: "#FFF", shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  saveBtnDisabled: { opacity: 0.6 },
  logoutBtn: { backgroundColor: "#ff4747ff", padding: 20, borderRadius: 30, borderWidth: 3, borderColor: "#FFF" },
  btnText: { fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", color: "#FFF", textAlign: "center" }
});