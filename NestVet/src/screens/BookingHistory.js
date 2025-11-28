import { View, ScrollView, StyleSheet, TouchableOpacity, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import Constants from 'expo-constants';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import React, { useState, useCallback } from 'react';
import { getUserProfile, getAppointments, getVetClinics } from '../utils/api';

export default function BookingHistory() {
  const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
  const host = hostURI.replace('exp://', '').split(':')[0];
  const navigation = useNavigation();

  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);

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

          const [profile, appointments] = await Promise.all([
            getUserProfile(userData.userid),
            getAppointments(userData.userid)
          ]);

          if (profile.success) {
            setUser(profile.user);
          }
          if (appointments.success) {
            setAppointments(appointments.appointments || []);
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
  
  return (
    <View style={{flex: 1}}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={27} color="black"/>
        </TouchableOpacity>
        <Text style={styles.headerText}>Booking History</Text>
      </View>
      
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {appointments.map(appointment => (
          <View style={styles.bookings}>
            <View style={styles.bookingsUpper}>
              <FontAwesome name="stethoscope" size={34} color="black" />
              <View>
                <Text style={styles.bookingTitle}>{appointment.cname || "Clinic Visit"}</Text>
                <Text style={styles.bookingSubTitle}>{appointment.pname || "Your Pet"}</Text>
              </View>
            </View>
            <View style={styles.bookingsLower}>
              <FontAwesome name="calendar" size={15} color="#777777ff"/>
              <Text style={styles.bookingDateText}>
                {formatBookingDate(appointment.aptmtDateAndTime)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
    top: 60
  },
  headerText: {
    fontSize: 25,
    fontFamily: "LeagueSpartan-SemiBold",
    textAlign: "center"
  },
  scrollView: { 
    backgroundColor: "#eaeaeaff", 
    marginTop: 40, 
    zIndex: 10 
  },
  bookings: { 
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
  bookingsUpper: { 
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
  bookingsLower: { 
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
});