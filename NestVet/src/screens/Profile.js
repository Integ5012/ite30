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
  ActivityIndicator,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserProfile, updateUserProfile, submitFeedback } from '../utils/api';
import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Constants from 'expo-constants';

export default function Profile(){
  const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
  const host = hostURI.replace('exp://', '').split(':')[0];
  const [imageCacheBuster, setImageCacheBuster] = useState(Date.now());
  const navigation = useNavigation();

  // State for user data
  const [user, setUser] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [pets, setPets] = useState([]);

  const [draftFirstName, setDraftFirstName] = useState('');
  const [draftLastName, setDraftLastName] = useState('');
  const [draftPhoneNum, setDraftPhoneNum] = useState('');
  const [imageUri, setImageUri] = useState('');

  const [showFeedback, setShowFeedback] = useState(false);
  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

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
              setDraftFirstName(fetchedUser.firstName);
              setDraftLastName(fetchedUser.lastName);
              setDraftPhoneNum(fetchedUser.phoneNum);
              setImagePath(fetchedUser.imagePath);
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
  
  // Initiate logout process (show feedback popup)
  const initiateLogout = () => {
    setShowFeedback(true);
  };

  // Actual logout after feedback or skip
  const performLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userData');
    navigation.replace("Login");
  };

  const handleBookingHistory = () => {
    navigation.navigate("Home", { screen: "BookingHistory" });
  };
  
  // Submit feedback
  const handleSubmitFeedback = async () => {
    if (!user || rating === 0) {
      Alert.alert("Please select a rating");
      return;
    }

    setSubmittingFeedback(true);
    try {
      const response = await submitFeedback(user.userid, rating, comments);
      if (response.success) {
        Alert.alert("Thank you!", "Your feedback has been submitted.");
      } else {
        Alert.alert("Error", "Failed to submit feedback.");
      }
    } catch (e) {
      console.error("Feedback submission error:", e);
      Alert.alert("Error", "An error occurred while submitting feedback.");
    } finally {
      setSubmittingFeedback(false);
      setShowFeedback(false);
      performLogout();
    }
  };

  // Skip feedback and logout
  const handleSkipFeedback = () => {
    setShowFeedback(false);
    performLogout();
  };

  // --- NEW: Update Profile Function ---
  const handleUpdateProfile = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("firstName", draftFirstName);
      formData.append("lastName", draftLastName);
      formData.append("phoneNum", draftPhoneNum);

      if (imageUri) {
        formData.append("profilePic", { 
          uri: imageUri, 
          name: `profile_${user.userid}.jpg`,
          type: 'image/jpeg',
        });
      }
      const response = await updateUserProfile(user.userid, formData);

      if (response.success) {
        Alert.alert("Success", "Profile updated successfully!");
        
        const updatedUser = { ...user, 
          firstName: draftFirstName, 
          lastName: draftLastName, 
          phoneNum: draftPhoneNum,
          imagePath: response.imagePath, 
          email };
        setUser(updatedUser);
        console.log(response.imagePath);
        setImagePath(response.imagePath);
        setImageCacheBuster(Date.now());
        setImageUri('');
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));

        setFirstName(draftFirstName);
        setLastName(draftLastName);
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

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission Required", "Please allow access to your photo library.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const imageUri = result.assets[0].uri;
    setImageUri(imageUri);
  };

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#DDB476" />
      </View>
    );
  }
  
  return(
    <View style={{flex: 1}}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
          <ScrollView contentContainerStyle={styles.mainContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.headerTitle}>Your Profile</Text>
            <View style={styles.picWrapper}>
              <Image style={styles.profilePic} source={ imageUri 
                  ? { uri: imageUri }  // preview of newly picked image
                  : imagePath 
                    ? { uri: `http://${host}:3000${imagePath}?v=${imageCacheBuster}` }
                    : require("../../assets/profilepic.jpg") }/>
              <TouchableOpacity style={styles.editPicBtn} onPress={handlePickImage}>
                <FontAwesome name="camera" size={25} color="#000"/>
              </TouchableOpacity>
            </View>
            
            <Text style={styles.userName}>{firstName} {lastName}</Text>
            
            <Text style={styles.label}>First Name</Text>
            <TextInput style={styles.input} value={draftFirstName} onChangeText={setDraftFirstName} />

            <Text style={styles.label}>Last Name</Text>
            <TextInput style={styles.input} value={draftLastName} onChangeText={setDraftLastName} />

            <Text style={styles.label}>Email address</Text>
            <TextInput 
              style={[styles.input, styles.inputDisabled]} 
              value={email} 
              editable={false} // Don't allow email editing
            />

            <Text style={styles.label}>Contact Number</Text>
            <TextInput 
              style={styles.input} 
              value={draftPhoneNum} 
              onChangeText={setDraftPhoneNum}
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
                <Image resizeMode="stretch" style={styles.petImage} source={{ uri: `http://${host}:3000${pet.imagePath}?v=${imageCacheBuster}`}} />
                <View>
                  <Text style={styles.petName}>{pet.pname}</Text>
                  <Text style={styles.petBreed}>{pet.breed} ({pet.species})</Text>
                </View>
              </TouchableOpacity>
            )) : (
              <Text style={styles.petBreed}>No pets added yet.</Text>
            )}
            
            <TouchableOpacity 
              style={[styles.saveBtn]} 
              onPress={handleBookingHistory}
            >
              <Text style={styles.btnText}>
                View Booking History
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.logoutBtn} onPress={initiateLogout}>
              <Text style={styles.btnText}>Log Out</Text>
            </TouchableOpacity>
          </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={showFeedback}
        animationType="slide"
        transparent={true}
        onRequestClose={handleSkipFeedback}
      >
        <KeyboardAvoidingView 
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Rate the App</Text>
            <Text style={styles.modalSubtitle}>We'd love your feedback before you go!</Text>

            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <FontAwesome
                    name={star <= rating ? 'star' : 'star-o'}
                    size={40}
                    color={star <= rating ? '#FFD700' : '#CCC'}
                    style={styles.star}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Comments (optional)</Text>
            <TextInput
              style={[styles.input, styles.commentsInput]}
              value={comments}
              onChangeText={setComments}
              multiline={true}
              numberOfLines={4}
              placeholder="Share your thoughts..."
            />

            <TouchableOpacity
              style={[styles.submitBtn, submittingFeedback && styles.saveBtnDisabled]}
              onPress={handleSubmitFeedback}
              disabled={submittingFeedback}
            >
              <Text style={styles.btnText}>
                {submittingFeedback ? "Submitting..." : "Submit & Logout"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.skipBtn} onPress={handleSkipFeedback}>
              <Text style={styles.skipBtnText}>Logout without feedback</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  mainContainer: { 
    paddingHorizontal: 20, 
    paddingTop: 10, 
    paddingBottom: 100, 
    gap: 20 
  },
  headerTitle: { 
    fontSize: 25, 
    fontFamily: "LeagueSpartan-SemiBold", 
    textAlign: "center" 
  },
  picWrapper: { 
    width: 210, 
    height: 210, 
    borderRadius: 105, 
    borderWidth: 5, 
    borderColor: "#FFF", 
    alignItems: "center", 
    justifyContent: "center", 
    alignSelf: "center", 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 10, 
    elevation: 5 
  },
  profilePic: { 
    width: 200, 
    height: 200, 
    borderRadius: 100, 
    overflow: "hidden" 
  },
  userName: { 
    fontSize: 30, 
    fontFamily: "LeagueSpartan-SemiBold", 
    textAlign: "center" 
  },
  label: { 
    fontSize: 20, 
    fontFamily: "LeagueSpartan-SemiBold" 
  },
  input: { 
    backgroundColor: "#dededeff", 
    padding: 10, 
    borderRadius: 10, 
    height: 50, 
    fontSize: 20, 
    fontFamily: "LeagueSpartan-Regular", 
    borderWidth: 2, 
    borderColor: "#c0c0c0ff" 
  },
  inputDisabled: { 
    backgroundColor: "#f0f0f0", 
    color: "#888" 
  },
  petCard: { 
    backgroundColor: "#dededeff", 
    padding: 20, 
    flexDirection: "row", 
    borderRadius: 10, 
    borderWidth: 2, 
    borderColor: "#c0c0c0ff", 
    gap: 20, 
    alignItems: 'center' 
  },
  petImage: { 
    width: 80, 
    height: 80, 
    borderRadius: 10, 
    borderWidth: 3, 
    borderColor: "#ffffffff" 
  },
  petName: { 
    fontSize: 20, 
    fontFamily: "LeagueSpartan-SemiBold" 
  },
  petBreed: { 
    fontSize: 15, 
    fontFamily: "LeagueSpartan-Regular" 
  },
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
  saveBtn: { 
    backgroundColor: "#DDB476", 
    padding: 20, 
    borderRadius: 30, 
    borderWidth: 3, 
    borderColor: "#FFF", 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 5, 
    elevation: 3 
  },
  saveBtnDisabled: { 
    opacity: 0.6 
  },
  logoutBtn: { 
    backgroundColor: "#ff4747ff", 
    padding: 20, 
    borderRadius: 30, 
    borderWidth: 3, 
    borderColor: "#FFF" 
  },
  btnText: { 
    fontSize: 20, 
    fontFamily: "LeagueSpartan-SemiBold", 
    color: "#FFF", 
    textAlign: "center" 
  },
  editPicBtn: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "#FFFFFF",
    padding: 8,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 32,
    paddingBottom: 72,
    borderRadius: 20,
    width: '80%',
    alignItems: 'center',
    gap: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontFamily: "LeagueSpartan-SemiBold",
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    fontFamily: "LeagueSpartan-Regular",
    textAlign: 'center',
    color: '#666',
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  star: {
    marginHorizontal: 5,
  },
  commentsInput: {
    minHeight: 100,
    width: "100%",
    padding: 14,
    textAlignVertical: 'top',
    fontSize: 16,
    fontFamily: "LeagueSpartan-Regular",
  },
  submitBtn: {
    backgroundColor: "#DDB476",
    padding: 15,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  skipBtn: {
    
  },
  skipBtnText: {
    fontSize: 16,
    fontFamily: "LeagueSpartan-Regular",
    color: '#666',
    textDecorationLine: 'underline',
  },
});