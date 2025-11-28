import { Text, View, StyleSheet, Image, TouchableOpacity, ScrollView} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import {useCallback, useState } from "react"; // Import React
import Constants from 'expo-constants';
import { getClinicServices } from "../utils/api";

export default function VetDetails(){
  const hostURI = Constants.linkingUri || Constants.manifest?.debuggerHost;
  const host = hostURI.replace('exp://', '').split(':')[0];
  const navigation = useNavigation();
  const route = useRoute();
  const [services, setServices] = useState([]);
  
  const { clinic } = route.params;

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const services = await getClinicServices(clinic.clinicid);

        if (services.success) {
          setServices(services.services);
        }
      };
      loadData();
    }, [])
  );

  const handleBooking = () => {
    navigation.navigate("BookingScreen", { clinic: clinic }); 
  };
  
  return(
    <SafeAreaView style={{flex: 1}} edges={"top"}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backIcon} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={27} color="black"/>
        </TouchableOpacity>
        <Text style={styles.headerText}>Veterinary Details</Text>
      </View>
      
      <ScrollView contentContainerStyle={{flexGrow: 1, paddingBottom: 100}} showsVerticalScrollIndicator={false}>
        <View>
          <Image style={styles.image} source={{ uri: `http://${host}:3000${clinic.imagePath}`}} resizeMode="cover"></Image>
          <View style={styles.vetDetails}>
            
            <Text style={styles.clinicName}>{clinic.cname}</Text>
            <View style={styles.line}></View>
            
            <Text style={styles.clinicInfo}>+63 912 345 678</Text>
          </View>
        </View>
        <View style={styles.container}>
          <View style={styles.card}>
            <Text style={styles.label}>Location</Text>
            
            <Text style={styles.locationText}>{clinic.location}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Services Offered</Text>
            {/* This will be loaded from your new 'service' tables */}
            {services.map(service => (
              <Text key={service.serviceid} style={styles.servicesText}>
                {service.serviceName}
              </Text>
            ))}
            
          </View>

          <TouchableOpacity style={styles.button} onPress={handleBooking}>
            <Ionicons name="book" size={20} color="#FFF"/>
            <Text style={styles.buttonText}>Book an appointment</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  topBar: { height: 100, justifyContent: "center", alignItems: "center", backgroundColor: "#FFF", paddingTop: 30 },
  backIcon: { position: "absolute", left: 20, top: 60 }, // Adjusted top
  headerText: { fontSize: 25, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center" },
  image: { width: "100%", height: 300 },
  vetDetails:{ padding: 20, backgroundColor: "#FFF", gap: 10 },
  clinicName: { fontSize: 24, fontFamily: "LeagueSpartan-SemiBold" }, // Larger font
  clinicInfo: { fontSize: 20, fontFamily: "LeagueSpartan-Regular", color: "#838383ff" },
  line: { height: 2, width: "100%", backgroundColor: "#c7c7c7ff" },
  container: { padding: 20, gap: 20 },
  card: { padding: 20, borderRadius: 20, backgroundColor: "#FFF", shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 5.84, elevation: 5 },
  label: { fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", marginBottom: 5 },
  locationText: { fontSize: 18, fontFamily: "LeagueSpartan-Regular", color: "#ff4141ff" },
  servicesText: { fontSize: 18, fontFamily: "LeagueSpartan-Regular", color: "#686868ff" },
  button: { flexDirection: "row", gap: 10, backgroundColor: "#DDB476", height: 60, borderRadius: 30, justifyContent: "center", alignItems: "center" },
  buttonText: { fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", color: "#FFF", textAlign: "center" }
});