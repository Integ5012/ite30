import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from '@expo/vector-icons';

export default function MainPage() {
    
  return(
    <ScrollView style={{
      backgroundColor: "#F2F2F2"
    }}>
      <SafeAreaView style={styles.mainContainer}>
        <View style={styles.topBar}>
          <Text style={{
            fontSize: 20,
            fontFamily: "LeagueSpartan-Regular",
            color: "#852221",
            width: "80%"
          }} numberOfLines={1}>Lot 29 Block 8 Eagle Crest Phase 1..</Text>
          <Image 
          style={{width: 50, height: 50, borderRadius: 30}}
          source={require("../../assets/profilepic.jpg")}/>
        </View>

        <View>
          <Text style={{
            fontSize: 32,
            fontFamily: "LeagueSpartan-SemiBold"
          }}>Good day, Nico!</Text>
          <Text style={{
            color: "#777777ff",
            fontSize: 18,
            fontFamily: "LeagueSpartan-Regular"
          }}>How is Max doing today?</Text>
        </View>

        <TouchableOpacity style={styles.appointmentBtn}>
          <Text style={{
            fontFamily: "LeagueSpartan-SemiBold",
            fontSize: 20,
            color: "#FFF"
          }}>Book a new appointment</Text>
        </TouchableOpacity>

        <Text style={{
          fontSize: 32,
          fontFamily: "LeagueSpartan-SemiBold"
        }}>Upcoming Bookings</Text>

        <View style={styles.upcomingBookings}>
          <View style={styles.upcomingBookingsUpper}>
            <FontAwesome name="stethoscope" size={34} color="black" />
            <View>
              <Text style={{
                fontSize: 25,
                fontFamily: "LeagueSpartan-SemiBold"
              }}>Monthly Checkup</Text>
              <Text style={{
                color: "#777777ff",
                fontFamily: "LeagueSpartan-Regular",
                fontSize: 18
              }}>Dr. Juan Dela Cruz</Text>
            </View>
          </View>

          <View style={styles.upcomingBookingsLower}>
            <FontAwesome name="calendar" size={15} color="#777777ff"/>
            <Text style={{
              fontFamily: "LeagueSpartan-Regular",
              fontSize: 17,
              color: "#777777ff"
            }}>Fri, Sept. 12 - 10:30 AM</Text>
            <TouchableOpacity style={styles.detailsBtn}>
              <Text style={{
                fontFamily: "LeagueSpartan-SemiBold",
                color: "#FFF"
              }}>Details</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={{
          fontSize: 32,
          fontFamily: "LeagueSpartan-SemiBold"
        }}>Near You</Text>

        <ScrollView style={styles.vetCards} horizontal
        showsHorizontalScrollIndicator={false}
        >
          <View style={styles.vetCardWrapper}>
            <ImageBackground style={styles.vetCard}  
              source={require("../../assets/clinic1.jpg")}
              >
              <View style={styles.vetDetails}>
                <Text style={styles.vetName}>Fusion Veterinary Orthopedius</Text>
                <Text style={styles.vetLocation}>Eagle Crest Phase 1, Bakakeng Norte</Text>
                <View style={{flexDirection: "row", gap: 5}}>
                  <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                  <Text style={styles.vetDistance}>3 minutes away</Text>
                </View>
              </View>
            </ImageBackground>
          </View>
          
          <View style={styles.vetCardWrapper}>
            <ImageBackground style={styles.vetCard}
            source={require("../../assets/clinic2.jpg")}>
              <View style={styles.vetDetails}>
                <Text style={styles.vetName}>BondVet</Text>
                <Text style={styles.vetLocation}>Marcos Highway, Bakakeng Central</Text>
                <View style={{flexDirection: "row", gap: 5}}>
                  <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                  <Text style={styles.vetDistance}>8 minutes away</Text>
                </View>
              </View>
            </ImageBackground>
          </View>
        </ScrollView>

        <Text style={{
          fontSize: 32,
          fontFamily: "LeagueSpartan-SemiBold"
        }}>Recommended Vets</Text>
        
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    paddingHorizontal: 30,
    gap: 20,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },

  appointmentBtn: {
    backgroundColor: "#DDB476",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    paddingVertical: 20
  },

  upcomingBookings: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 30,
    gap: 30,
    // IOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 5.84,
    // Android shadow
    elevation: 5,
  },

  upcomingBookingsUpper: {
    justifyContent: "flex-start",
    flexDirection: "row",
    gap: 10,
    alignItems: "center"
  },

  upcomingBookingsLower: {
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
  },

  detailsBtn: {
    backgroundColor: "#DDB476",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    paddingVertical: 10,
    width: 100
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
    elevation: 5,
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
    height: "40%",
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

  vetDistance: {
    fontFamily: "LeagueSpartan-Regular",
    fontSize: 15,
    color: "#777777ff"
  }
});