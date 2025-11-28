import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ImageBackground, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome, Entypo, Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import React, { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserProfile, getAppointments, getVetClinics } from '../utils/api';
import Constants from 'expo-constants';

export default function Home() {
  const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
  const host = hostURI.replace('exp://', '').split(':')[0];
  const navigation = useNavigation();
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setLoading(true);
        try {
          const userDataString = await AsyncStorage.getItem('userData');
          if (!userDataString) {
            navigation.replace('Login');
            return;
          }
          const userData = JSON.parse(userDataString);

          const [profile, appointments, clinics] = await Promise.all([
            getUserProfile(userData.userid),
            getAppointments(userData.userid),
            getVetClinics()
          ]);

          if (profile.success) {
            setUser(profile.user);
          }
          if (appointments.success) {
            setAppointments(appointments.appointments || []);
          }
          if (clinics.success) {
            setClinics(clinics.clinics || []);
          }

        } catch (e) {
          console.error("Failed to load home screen data", e);
          Alert.alert("Error", "Failed to load data.");
        } finally {
          setLoading(false);
        }
      };
      loadData();
    }, [])
  );

  const formatBookingDate = (dateTimeString) => {
    if (!dateTimeString) return "No date";
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  }
  
  const handleDetails = (clinic) => {
    navigation.navigate("VetDetails", { clinic: clinic });
  };

  const handleBooking = () => {
    if(clinics.length > 0) {
      navigation.navigate("BookingScreen", { clinic: clinics[0] });
    } else {
      Alert.alert("No clinics available", "Please check back later.");
    }
  };

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: "#eaeaeaff"}}>
        <ActivityIndicator size="large" color="#DDB476" />
      </View>
    );
  }

  const upcomingBooking = appointments.length > 0 ? appointments[0] : null;

  return(
    <View style={{flex: 1}}>
      
      {/* FLOATING AI CHAT BUTTON */}
      <TouchableOpacity 
        style={styles.aiChatButton}
        onPress={() => navigation.navigate("AIChat")}
      >
        <Ionicons name="chatbubble-ellipses" size={28} color="#FFF" />
      </TouchableOpacity>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <SafeAreaView style={styles.mainContainer}>
          <View>
            <Text style={styles.headerTitle}>
              {user ? `Good day, ${user.firstName}!` : 'Good day!'}
            </Text>
            <Text style={styles.subHeader}>How are your pets doing today?</Text>
          </View>

          <TouchableOpacity style={styles.appointmentBtn} onPress={handleBooking}>
            <Text style={styles.appointmentBtnText}>Book a new appointment</Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Upcoming Bookings</Text>

          {upcomingBooking ? (
            <View style={styles.upcomingBookings}>
              <View style={styles.upcomingBookingsUpper}>
                <FontAwesome name="stethoscope" size={34} color="black" />
                <View>
                  <Text style={styles.bookingTitle}>{upcomingBooking.cname || "Clinic Visit"}</Text>
                  <Text style={styles.bookingSubTitle}>For: {upcomingBooking.pname || "Your Pet"}</Text>
                </View>
              </View>
              <View style={styles.upcomingBookingsLower}>
                <FontAwesome name="calendar" size={15} color="#777777ff"/>
                <Text style={styles.bookingDateText}>
                  {formatBookingDate(upcomingBooking.aptmtDateAndTime)}
                </Text>
                <View style={{
                  backgroundColor: statusStyles[upcomingBooking.status]?.bg || '#FFF',
                  borderColor: statusStyles[upcomingBooking.status]?.border || '#DDD',
                  borderWidth: 1,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 20,
                }}>
                  <Text style={{ color: statusStyles[upcomingBooking.status]?.text || '#000', fontFamily: "LeagueSpartan-Regular" }}>
                    {upcomingBooking.status.charAt(0).toUpperCase() + upcomingBooking.status.slice(1)}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.upcomingBookings}>
              <Text style={styles.bookingSubTitle}>No upcoming bookings.</Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>Near You</Text>
          <ScrollView style={styles.vetCards} horizontal showsHorizontalScrollIndicator={false}>
            {clinics.map(clinic => (
              <TouchableOpacity key={clinic.clinicid} onPress={() => handleDetails(clinic)}>
                <View style={styles.vetCardWrapper}>
                  <ImageBackground style={styles.vetCard} source={{ uri: `http://${host}:3000${clinic.imagePath}`}}>
                    <View style={styles.vetDetails}>
                      <Text style={styles.vetName}>{clinic.cname}</Text>
                      <Text style={styles.vetLocation}>{clinic.location}</Text>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.sectionTitle}>Recommended Vets</Text>
          <View style={styles.recVets}>
            {clinics.map(clinic => (
              <TouchableOpacity key={clinic.clinicid} onPress={() => handleDetails(clinic)}>
                <View style={styles.vetCardWrapperFull}>
                  <ImageBackground style={styles.vetCardFull} source={{ uri: `http://${host}:3000${clinic.imagePath}`}}>
                    <View style={styles.vetDetails}>
                      <Text style={styles.vetName}>{clinic.cname}</Text>
                      <Text style={styles.vetLocation}>{clinic.location}</Text>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            ))}
          </View>

        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const statusStyles = {
  pending:    { bg: '#FFFBEB', border: '#F59E0B', text: '#92400E' },
  accepted:   { bg: '#ECFDF5', border: '#10B981', text: '#065F46' },
  declined:   { bg: '#FEF2F2', border: '#EF4444', text: '#991B1B' },
  completed:  { bg: '#ECFDF5', border: '#059669', text: '#064E3B' },
  cancelled:  { bg: '#F7F7F8', border: '#9CA3AF', text: '#374151' },
};

const styles = StyleSheet.create({
  scrollView: { 
    backgroundColor: "#eaeaeaff", 
    marginTop: 40, 
    zIndex: 10 
  },
  mainContainer: { 
    paddingHorizontal: 30, 
    gap: 20 
  },
  headerTitle: { fontSize: 32, fontFamily: "LeagueSpartan-SemiBold" },
  subHeader: { 
    color: "#777777ff", 
    fontSize: 18, 
    fontFamily: "LeagueSpartan-Regular" 
  },
  appointmentBtn: { 
    backgroundColor: "#DDB476", 
    alignItems: "center", 
    justifyContent: "center", 
    borderRadius: 30, 
    paddingVertical: 20 
  },
  appointmentBtnText: { 
    fontFamily: "LeagueSpartan-SemiBold", 
    fontSize: 20, 
    color: "#FFF" 
  },
  sectionTitle: { 
    fontSize: 32, 
    fontFamily: "LeagueSpartan-SemiBold" 
  },
  upcomingBookings: { 
    backgroundColor: "#FFF", 
    padding: 20, 
    borderRadius: 30, 
    gap: 30, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.10, 
    shadowRadius: 5.84, 
    elevation: 5 
  },
  upcomingBookingsUpper: { 
    justifyContent: "flex-start", 
    flexDirection: "row", 
    gap: 10, 
    alignItems: "center" 
  },
  bookingTitle: { 
    fontSize: 25, 
    fontFamily: "LeagueSpartan-SemiBold" 
  },
  bookingSubTitle: { 
    color: "#777777ff", 
    fontFamily: "LeagueSpartan-Regular",
     fontSize: 18 
    },
  upcomingBookingsLower: { 
    justifyContent: "space-between", 
    alignItems: "center", 
    flexDirection: "row" 
  },
  bookingDateText: { 
    fontFamily: "LeagueSpartan-Regular", 
    fontSize: 17, 
    color: "#777777ff", 
    flex: 1, 
    marginLeft: 10 
  },
  detailsBtn: { 
    backgroundColor: "#DDB476", 
    alignItems: "center", 
    justifyContent: "center", 
    borderRadius: 30, 
    paddingVertical: 10, 
    width: 100 
  },
  detailsBtnText: { 
    fontFamily: "LeagueSpartan-SemiBold",
     color: "#FFF" 
    },
  vetCards: { 
    flexDirection: "row", 
    overflow: "visible" 
  },
  vetCardWrapper: { 
    borderRadius: 30, 
    marginRight: 20, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.20, 
    shadowRadius: 5.84, 
    elevation: 5 
  },
  vetCard: { 
    width: 300, 
    height: 250, 
    borderRadius: 30, 
    overflow: "hidden", 
    justifyContent: "flex-end" 
  },
  vetDetails: { 
    backgroundColor: "#FFF", 
    minHeight: "30%", 
    width: "100%", 
    padding: 20, 
    gap: 5 
  },
  vetName: { 
    fontFamily: "LeagueSpartan-SemiBold", 
    fontSize: 18 
  },
  vetLocation: { 
    fontFamily: "LeagueSpartan-Regular", 
    fontSize: 15, 
    color: "#EE6F6F" 
  },
  recVets: { width: "100%", gap: 20 },
  vetCardWrapperFull: { 
    width: "100%", 
    borderRadius: 30, 
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.20, 
    shadowRadius: 5.84, 
    elevation: 5 
  },
  vetCardFull: { 
    width: "100%", 
    height: 250, borderRadius: 30, 
    overflow: "hidden", 
    ustifyContent: "flex-end" 
  },
  aiChatButton: {
    position: 'absolute',
    right: 20,
    bottom: 140, // Above the tab bar
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DDB476',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    zIndex: 100
  }
});