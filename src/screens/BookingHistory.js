import { View, ScrollView, StyleSheet, TouchableOpacity, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import Constants from 'expo-constants';
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import React, { useState, useCallback } from 'react';
import { getUserProfile, getAppointments, getVetClinics } from '../utils/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function BookingHistory() {
  const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
  const host = hostURI.replace('exp://', '').split(':')[0];
  const navigation = useNavigation();

  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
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
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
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
          <View key={appointment.aptmtid} style={styles.bookings}>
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
              <View style={{
                backgroundColor: statusStyles[appointment.status]?.bg || '#FFF',
                borderColor: statusStyles[appointment.status]?.border || '#DDD',
                borderWidth: 1,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
              }}>
                <Text style={{ color: statusStyles[appointment.status]?.text || '#000', fontFamily: "LeagueSpartan-Regular" }}>
                  {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                </Text>
              </View>
            </View>
          </View>
        ))}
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
  topBar: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    paddingTop: Constants.statusBarHeight || 20,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },

  backButton: {
    position: 'absolute',
    left: 16,
    zIndex: 10,
  },

  headerText: {
    fontSize: 24,
    fontFamily: "LeagueSpartan-SemiBold",
    flex: 1,
    textAlign: 'center',
    marginLeft: -30,
  },
  scrollView: { 
    backgroundColor: "#eaeaeaff", 
    padding: 20,
  },
  bookings: { 
    marginVertical: 10,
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