import { StyleSheet, View, Text, TextInput, Image, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import DropDownPicker from "react-native-dropdown-picker";
import { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function BookingScreen(){
  const [open, setOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [services, setServices] = useState([
    {label: "Check-up", value: "checkup"},
    {label: "Vaccination", value: "vaccination"},
    {label: "Surgery", value: "surgery"}
  ]);

  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(true);

  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(true);

  const onChangeDate = (_, selectedDate) => {
    if (selectedDate) setDate(selectedDate);
  }

  const onChangeTime = (_, selectedTime) => {
    if (selectedTime) setTime(selectedTime);
  }
  const navigation = useNavigation();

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
        }}>Appointment Details</Text>
      </View>
      <ScrollView style={{flexGrow: 1}} contentContainerStyle={{padding: 20, gap: 20, paddingBottom: 100}}>
        <Text style={styles.label}>Select pet</Text>
        <View style={styles.pets}>
          <TouchableOpacity style={styles.petCard}>
            <Image resizeMode="stretch" style={styles.petImage} source={require("../../assets/ronald.png")}/>
            <View>
              <Text style={{
                fontSize: 20,
                fontFamily: "LeagueSpartan-SemiBold"
              }}>Ronald</Text>
              <Text style={{
                fontSize: 15,
                fontFamily: "LeagueSpartan-Regular"
              }}>Orange Tabby</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.petCard}>
            <Image resizeMode="stretch" style={styles.petImage} source={require("../../assets/larry.jpeg")}/>
            <View>
              <Text style={{
                fontSize: 20,
                fontFamily: "LeagueSpartan-SemiBold"
              }}>Larry</Text>
              <Text style={{
                fontSize: 15,
                fontFamily: "LeagueSpartan-Regular"
              }}>Black cat</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addCard}>
            <FontAwesome name="plus-square-o" size={30} color="black"/>
            <Text style={{
              fontSize: 20,
              fontFamily: "LeagueSpartan-SemiBold"
            }}>Add a new pet</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Select service</Text>
        <View style={styles.dropdownWrapper}>
          <DropDownPicker
            open={open}
            value={selectedService}
            items={services}
            setOpen={setOpen}
            setValue={setSelectedService}
            setItems={setServices}
            placeholder="Choose a service..."
            style={styles.dropdown}
            dropDownContainerStyle={styles.dropdownContainer}
            textStyle={styles.dropdownText}
            listMode="SCROLLVIEW"
            scrollViewProps={{
              nestedScrollEnabled: true,
            }}
            />
        </View>

        <Text style={styles.label}>Appointment Date</Text>
        <View style={styles.inputBox}>
          <Text>{date.toDateString()}</Text>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onChangeDate}/>
          )}
        </View>

        <Text style={styles.label}>Appointment Time</Text>
        <View style={styles.inputBox}>
          <Text style={styles.inputText}>
            {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          {showTimePicker && (
          <DateTimePicker
            value={time}
            mode="time"
            display="default"
            onChange={onChangeTime}/>
        )}
        </View>

        <TouchableOpacity style={styles.button}>
          <Text style={{
              fontSize: 20,
              fontFamily: "LeagueSpartan-SemiBold",
              color: "#FFF",
              textAlign: "center"
          }}>Confirm Booking</Text>
        </TouchableOpacity>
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

  label: {
    fontSize: 25,
    fontFamily: "LeagueSpartan-SemiBold"
  },

  pets: {
    gap: 20
  },

  petCard: {
    backgroundColor: "#dededeff",
    padding: 20,
    flexDirection: "row",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#c0c0c0ff",
    gap: 20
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
    alignItems: "center"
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
  }
});