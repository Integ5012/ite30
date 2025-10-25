import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Image, ScrollView, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome, Entypo } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function Home() {
  const navigation = useNavigation();
  const handleDetails = () => {
    navigation.navigate("VetDetails");
  };
  return(
    <View>
      <View style={styles.topBarWrapper}>
        <SafeAreaView>
          <TouchableOpacity>
            <View style={styles.topBar}>
              <Entypo name="location-pin" size={20} color="#852221" />
              <Text
                style={{
                  fontSize: 20,
                  fontFamily: "LeagueSpartan-Regular",
                  color: "#852221",
                  width: "100%",
                }}
                numberOfLines={1}
              >
                Lot 29 Block 8 Eagle Crest Phase 1..
              </Text>
            </View>
          </TouchableOpacity>
          
        </SafeAreaView>
      </View>
      
      <ScrollView style={{
        backgroundColor: "#eaeaeaff",
        marginTop: 140,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        zIndex: 10
      }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}>
        <SafeAreaView style={styles.mainContainer}>
          <View>
            <Text style={{
              fontSize: 32,
              fontFamily: "LeagueSpartan-SemiBold"
            }}>Good day, Nico!</Text>
            <Text style={{
              color: "#777777ff",
              fontSize: 18,
              fontFamily: "LeagueSpartan-Regular"
            }}>How is Ronald doing today?</Text>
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
            <TouchableOpacity onPress={handleDetails}>
              <View style={styles.vetCardWrapper}>
                <ImageBackground style={styles.vetCard}  
                  source={require("../../assets/clinic1.jpg")}
                  >
                  <View style={styles.vetDetails}>
                    <Text style={styles.vetName}>Fusion Veterinary Orthopedius</Text>
                    <Text style={styles.vetLocation}>Eagle Crest Phase 1, Bakakeng Norte</Text>
                    <View style={{flexDirection: "row", gap: 5}}>
                      {/* IMPLEMENT THIS AT A LATER VERSION
                      <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                      <Text style={styles.vetDistance}>3 minutes away</Text>*/}
                    </View>
                  </View>
                </ImageBackground>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleDetails}>
              <View style={styles.vetCardWrapper}>
                <ImageBackground style={styles.vetCard}
                source={require("../../assets/clinic2.jpg")}>
                  <View style={styles.vetDetails}>
                    <Text style={styles.vetName}>BondVet</Text>
                    <Text style={styles.vetLocation}>Marcos Highway, Bakakeng Central</Text>
                    <View style={{flexDirection: "row", gap: 5}}>
                      {/* IMPLEMENT THIS AT A LATER VERSION
                      <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                      <Text style={styles.vetDistance}>8 minutes away</Text>*/}
                    </View>
                  </View>
                </ImageBackground>
              </View>
            </TouchableOpacity>
            
            
          </ScrollView>

          <Text style={{
            fontSize: 32,
            fontFamily: "LeagueSpartan-SemiBold"
          }}>Recommended Vets</Text>

          <View style={styles.recVets}>

            <TouchableOpacity onPress={handleDetails}>
              <View style={styles.vetCardWrapperFull}>
                <ImageBackground style={styles.vetCardFull}  
                  source={require("../../assets/clinic1.jpg")}
                  >
                  <View style={styles.vetDetails}>
                    <Text style={styles.vetName}>Fusion Veterinary Orthopedius</Text>
                    <Text style={styles.vetLocation}>Eagle Crest Phase 1, Bakakeng Norte</Text>
                    <View style={{flexDirection: "row", gap: 5}}>
                      {/* IMPLEMENT THIS AT A LATER VERSION
                      <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                      <Text style={styles.vetDistance}>3 minutes away</Text>*/}
                    </View>
                  </View>
                </ImageBackground>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleDetails}>
              <View style={styles.vetCardWrapperFull}>
                <ImageBackground style={styles.vetCardFull}
                source={require("../../assets/clinic2.jpg")}>
                  <View style={styles.vetDetails}>
                    <Text style={styles.vetName}>BondVet</Text>
                    <Text style={styles.vetLocation}>Marcos Highway, Bakakeng Central</Text>
                    <View style={{flexDirection: "row", gap: 5}}>

                      {/*IMPLEMENT THIS AT A LATER VERSION
                      <FontAwesome name="motorcycle" size={15} color="#777777ff"/>
                      <Text style={styles.vetDistance}>8 minutes away</Text>*/}
                    </View>
                  </View>
                </ImageBackground>
              </View>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ScrollView>
    </View>
    
  );
}

const styles = StyleSheet.create({
 topBarWrapper: {
    paddingHorizontal: 30,
    paddingTop: 10,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 0,
    backgroundColor: "#FFF",
    height: "50%"
  },

 

  mainContainer: {
    paddingHorizontal: 30,
    gap: 20,
  },

  topBar: {
    backgroundColor: "#dededeff",
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    
    padding: 20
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
  },

  recVets: {
    width: "100%",
    gap: 20,
  },

  vetCardWrapperFull: {
    width: "100%",
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.20,
    shadowRadius: 5.84,
    elevation: 5,
  },

  vetCardFull: {
    width: "100%",
    height: 250,
    borderRadius: 30,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
});