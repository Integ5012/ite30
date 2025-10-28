import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert, 
  ActivityIndicator, 
  Platform,
  KeyboardAvoidingView
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addPet } from '../utils/api'; // Import your API function

export default function AddPetScreen(){
  const navigation = useNavigation();
  
  // Form State
  const [pname, setPname] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  
  // Date Picker State
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // App State
  const [userid, setUserid] = useState(null);
  const [loading, setLoading] = useState(false);

  // Get the logged-in user's ID when the screen loads
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          setUserid(userData.userid);
        } else {
          Alert.alert("Error", "You must be logged in to add a pet.");
          navigation.goBack();
        }
      } catch (e) {
        console.error("Failed to load user data", e);
      }
    };
    loadUserId();
  }, []);

  // Handler for the date picker
  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false); // Always hide picker
    if (selectedDate) {
      setDate(selectedDate); // Update the date
    }
  }

  // Handler for the "Add Pet" button
  const handleAddPet = async () => {
    // Validation
    if (!pname || !species || !breed || !userid) {
      Alert.alert("Missing Information", "Please fill in all fields.");
      return;
    }

    setLoading(true);

    // Format the birthdate for MySQL (YYYY-MM-DD)
    const birthdate = date.toISOString().split('T')[0];

    const petData = {
      userid,
      pname,
      species,
      breed,
      birthdate
    };

    try {
      const response = await addPet(petData);
      if (response.success) {
        Alert.alert("Success", "Your pet has been added!");
        navigation.goBack(); // Go back to the previous screen (Profile or Booking)
      } else {
        Alert.alert("Error", response.message || "Could not add pet.");
      }
    } catch (error) {
      console.error("Add pet error:", error);
      Alert.alert("Error", "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return(
    <SafeAreaView style={{flex: 1, backgroundColor: "#F2F2F2"}} edges={"top"}>
      <KeyboardAvoidingView 
        style={{flex: 1}}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* --- Top Bar --- */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={27} color="black"/>
          </TouchableOpacity>
          <Text style={styles.headerText}>Add a New Pet</Text>
        </View>

        <ScrollView style={{flexGrow: 1}} contentContainerStyle={styles.container}>
          <Text style={styles.label}>Pet's Name</Text>
          <TextInput 
            style={styles.input}
            placeholder="e.g., Ronald"
            value={pname}
            onChangeText={setPname}
          />

          <Text style={styles.label}>Species</Text>
          <TextInput 
            style={styles.input}
            placeholder="e.g., Cat, Dog"
            value={species}
            onChangeText={setSpecies}
          />

          <Text style={styles.label}>Breed</Text>
          <TextInput 
            style={styles.input}
            placeholder="e.g., Orange Tabby, Golden Retriever"
            value={breed}
            onChangeText={setBreed}
          />

          <Text style={styles.label}>Birthdate</Text>
          <TouchableOpacity style={styles.inputBox} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.inputText}>{date.toDateString()}</Text>
            <FontAwesome name="calendar" size={20} color="#888" />
          </TouchableOpacity>

          {/* Conditional Date Picker */}
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onChangeDate}
              maximumDate={new Date()} // Can't add a pet from the future
            />
          )}

          {/* --- Submit Button --- */}
          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleAddPet}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Confirm & Add Pet</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- STYLES ---
const styles = StyleSheet.create({
  container: {
    padding: 20, 
    gap: 20, 
    paddingBottom: 100
  },
  topBar: {
    height: 100,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
    paddingTop: 30
  },
  backIcon: {
    position: "absolute",
    left: 20,
    top: 60 // Adjust as needed
  },
  headerText: {
    fontSize: 25,
    fontFamily: "LeagueSpartan-SemiBold",
    textAlign: "center"
  },
  label: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold"
  },
  input: {
    fontFamily: "LeagueSpartan-Regular",
    fontSize: 20,
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    height: 60,
  },
  inputBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 60,
  },
  inputText: {
    fontSize: 18,
    color: "black",
    fontFamily: "LeagueSpartan-Regular",
  },
  button: {
    gap: 10,
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center"
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold",
    color: "#FFF",
    textAlign: "center"
  }
});