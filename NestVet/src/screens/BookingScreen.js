import { StyleSheet, View, Text, Image, TouchableOpacity, ScrollView, Alert, Platform, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import DropDownPicker from "react-native-dropdown-picker";
import React, { useState, useCallback, useEffect } from "react";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
// FIX: Import all required API functions
import { getUserProfile, createAppointment, getClinicServices } from "../utils/api"; 

export default function BookingScreen(){
  const navigation = useNavigation();
  const route = useRoute(); // Hook to get route params
  
  // FIX: Get the full clinic object passed from VetDetails
  const { clinic } = route.params; 

  // Dropdown state
  const [open, setOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [services, setServices] = useState([]); // FIX: State for services, will be loaded from API

  // Date/Time state
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  // Data state
  const [pets, setPets] = useState([]); // FIX: State for pets, will be loaded from API
  const [selectedPet, setSelectedPet] = useState(null); 
  const [userid, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user, pets, and services when screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setLoading(true);
        try {
          // 1. Get user ID from storage
          const userDataString = await AsyncStorage.getItem('userData');
          if (!userDataString) {
            Alert.alert("Error", "You must be logged in to book.");
            navigation.goBack();
            return;
          }
          const userData = JSON.parse(userDataString);
          setUserId(userData.userid);

          // 2. Fetch user profile (to get pets)
          // FIX: Fetching user's pets from API
          const profileData = await getUserProfile(userData.userid);
          if (profileData.success) {
            setPets(profileData.pets || []);
          } else {
            Alert.alert("Error", "Could not load your pets.");
          }

          // 3. Fetch services for THIS clinic
          // FIX: Fetching services for THIS clinic from API
          const serviceData = await getClinicServices(clinic.clinicid);
          if (serviceData.success && serviceData.services) {
            // Format for DropDownPicker
            const formattedServices = serviceData.services.map(s => ({
              label: s.serviceName,
              value: s.serviceid // Using name as value, you could also use s.serviceid
            }));
            setServices(formattedServices);
          } else {
            Alert.alert("Error", "Could not load clinic services.");
          }

        } catch (e) {
          console.error("Failed to load data", e);
        } finally {
          setLoading(false);
        }
      };
      
      loadData();
    }, [clinic.clinicid]) // Re-run if the clinic ID changes
  );

  // --- Date & Time Picker Functions ---
  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  }
  const onChangeTime = (event, selectedTime) => {
    setShowTimePicker(false);
    if (selectedTime) setTime(selectedTime);
  }

  // --- Button Press Handlers ---
  const handleConfirm = async () => {
    if (!selectedPet || !selectedService || !clinic.clinicid || !userid) {
      Alert.alert("Missing Information", "Please select a pet and a service.");
      return;
    }

    setLoading(true);

    // Combine date and time
    const combinedDateTime = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      time.getHours(),
      time.getMinutes()
    );

    // Format for MySQL (YYYY-MM-DD HH:MM:SS)
    const aptmtDateAndTime = combinedDateTime.toISOString().slice(0, 19).replace('T', ' ');

    const appointmentData = {
      userid: userid,
      clinicid: clinic.clinicid, // Use the ID from the clinic object
      petid: selectedPet, 
      aptmtDateAndTime: aptmtDateAndTime,
      serviceid: selectedService, // Store the selected service name
    };

    // NOTE: Your 'appointment' table in the database might not have a 'service' column.
    // You will need to add a `service VARCHAR(255)` column to your 'appointment' table.

    try {
      const response = await createAppointment(appointmentData);
      if (response.success) {
        Alert.alert("Success", "Appointment booked successfully!");
        navigation.navigate("HomeScreen"); // Go to home screen
      } else {
        Alert.alert("Booking Failed", response.message || "Could not book appointment.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Show loading indicator while fetching data
  if (loading && services.length === 0) { // Check services.length to avoid flicker
    return (
      <SafeAreaView style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="#DDB476" />
      </SafeAreaView>
    );
  }

  return(
    <SafeAreaView style={{flex: 1, backgroundColor: "#F2F2F2"}} edges={"top"}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={27} color="black"/>
        </TouchableOpacity>
        {/* Display the clinic's name dynamically */}
        <Text style={styles.headerText} numberOfLines={1}>{clinic.cname}</Text>
      </View>
      
      <ScrollView 
        style={{flexGrow: 1}} 
        contentContainerStyle={styles.container} 
        nestedScrollEnabled={true} // Important for DropDownPicker
      >
        <Text style={styles.label}>Select pet</Text>
        <View style={styles.pets}>
          
          {/* Loop over pets from state and render them */}
          {pets.map((pet) => (
            <TouchableOpacity 
              key={pet.petid}
              // FIX: This onPress handles pet selection
              style={[styles.petCard, selectedPet === pet.petid && styles.petCardSelected]}
              onPress={() => setSelectedPet(pet.petid)}
            >
              <Image 
                resizeMode="stretch" 
                style={styles.petImage} 
                source={{ uri: `http://LAPTOP-HVKS1OKR.local:3000${pet.imagePath}`}} // NOTE: Image is still hard-coded
              />
              <View>
                <Text style={styles.petName}>{pet.pname}</Text>
                <Text style={styles.petBreed}>{pet.breed}</Text>
              </View>
            </TouchableOpacity>
          ))}

          <TouchableOpacity 
            style={styles.addCard}
            // FIX: This onPress navigates to the AddPet screen (nested navigation)
            onPress={() => navigation.navigate("Home", { screen: "AddPet" })} 
          >
            <FontAwesome name="plus-square-o" size={30} color="black"/>
            <Text style={styles.petName}>Add a new pet</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Select service</Text>
        <View style={styles.dropdownWrapper}>
          <DropDownPicker
            open={open}
            value={selectedService}
            items={services} // FIX: Use services from state
            setOpen={setOpen}
            setValue={setSelectedService}
            setItems={setServices}
            placeholder="Choose a service..."
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            textStyle={styles.dropdownText}
            listMode="SCROLLVIEW"
            zIndex={1000} // Make sure it floats on top
            scrollViewProps={{
              nestedScrollEnabled: true,
            }}
          />
        </View>

        <Text style={styles.label}>Appointment Date</Text>
        <TouchableOpacity style={styles.inputBox} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.inputText}>{date.toDateString()}</Text>
          <FontAwesome name="calendar" size={20} color="#888" />
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker value={date} mode="date" display="default" onChange={onChangeDate}/>
        )}

        <Text style={styles.label}>Appointment Time</Text>
        <TouchableOpacity style={styles.inputBox} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.inputText}>
            {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          <FontAwesome name="clock-o" size={20} color="#888" />
        </TouchableOpacity>
        {showTimePicker && (
          <DateTimePicker value={time} mode="time" display="default" onChange={onChangeTime}/>
        )}

        <TouchableOpacity 
          style={[styles.button, (loading || !selectedPet || !selectedService) && styles.buttonDisabled]} 
          onPress={handleConfirm}
          disabled={loading || !selectedPet || !selectedService} // Disable button if loading or fields missing
        >
          <Text style={styles.buttonText}>
            {loading ? "Booking..." : "Confirm Booking"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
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
    paddingTop: 30,
    paddingHorizontal: 60, // Add padding so back icon doesn't overlap text
  },
  backIcon: {
    position: "absolute",
    left: 20,
    top: 60 
  },
  headerText: {
    fontSize: 25,
    fontFamily: "LeagueSpartan-SemiBold",
    textAlign: "center"
  },
  label: {
    fontSize: 25,
    fontFamily: "LeagueSpartan-SemiBold",
    zIndex: 0, 
  },
  pets: {
    gap: 20,
    zIndex: 0,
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
  petCardSelected: {
    borderColor: "#DDB476", 
    borderWidth: 3,
    backgroundColor: "#fff"
  },
  addCard: {
    backgroundColor: "#dededeff",
    padding: 20,
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#c0c0c0ff",
    alignItems: "center",
    justifyContent: "center",
    gap: 20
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
  dropdownWrapper: {
    zIndex: 10, 
  },
  dropdown: {
    backgroundColor: "#fff",
    borderColor: "#ccc",
    borderRadius: 10,
  },
  dropdownContainer: {
    borderColor: "#ccc",
  },
  dropdownText: {
    fontSize: 18,
    fontFamily: "LeagueSpartan-Regular",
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
    zIndex: 0,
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
    alignItems: "center",
    zIndex: 0,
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