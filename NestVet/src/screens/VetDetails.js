import { Text, View, StyleSheet, Image, TouchableOpacity, ScrollView} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function VetDetails(){
  const navigation = useNavigation();

  const handleBooking = () => {
    navigation.navigate("BookingScreen");
  };
  return(
    
    <SafeAreaView style={{flex: 1}} edges={"top"}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={27} color="black"/>
        </TouchableOpacity>
        
        <Text style={{
          fontSize: 25,
          fontFamily: "LeagueSpartan-SemiBold",
          textAlign: "center"
        }}>Veterinary Details</Text>
      </View>
      

      <ScrollView contentContainerStyle={{flexGrow: 1, paddingBottom: 100}} showsVerticalScrollIndicator={false}>
        <View>
          <Image style={styles.image} source={require("../../assets/clinic1.jpg")} resizeMode="cover"></Image>
          <View style={styles.vetDetails}>
            <Text style={{
              fontSize: 20,
              fontFamily: "LeagueSpartan-SemiBold"
            }}>Fusion Veterinary Orthopedius</Text>
            <View style={styles.line}></View>
            <Text style={{
              fontSize: 20,
              fontFamily: "LeagueSpartan-Regular",
              color: "#838383ff"
            }}>+63 912 345 678</Text>
          </View>
        </View>
        <View style={styles.container}>
          <View style={styles.card}>
            <Text style={styles.label}>Location</Text>
            <Text style={{
              fontSize: 18,
              fontFamily: "LeagueSpartan-Regular",
              color: "#ff4141ff"
            }}>Eagle Crest Phase 1, Bakakeng Norte</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Services Offered</Text>
            <Text style={{
              fontSize: 18,
              fontFamily: "LeagueSpartan-Regular",
              color: "#686868ff"
            }}>Here at Fusion Veterinary Orthopedius, we provide a full range of orthopedic and general veterinary 
              services from preventive care to advanced surgical treatments all dedicated to keeping your pets active, 
              healthy, and pain-free.</Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleBooking}>
            <Ionicons name="book" size={20} color="#FFF"/>
            <Text style={{
              fontSize: 20,
              fontFamily: "LeagueSpartan-SemiBold",
              color: "#FFF",
              textAlign: "center"
            }}>Book an appointment</Text>

          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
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
    top: "70%"
  },

  image: {
    width: "100%",
    height: 300
  },

  vetDetails:{
    padding: 20,
    backgroundColor: "#FFF",
    gap: 10
  },

  line: {
    height: 2,
    width: "100%",
    backgroundColor: "#c7c7c7ff",
    
  },

  container: {
    padding: 20,
    gap: 20
  },

  card: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#FFF",
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 5.84,
    elevation: 5,
  },

  label: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold"
  },

  button: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center"
  }
});