import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Image, ImageBackground, Modal, KeyboardAvoidingView, Platform, Keyboard} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';

export default function Profile(){
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const navigation = useNavigation();

  const handleLogout = () => {
    navigation.navigate("Login");
  };

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      setKeyboardHeight(e.endCoordinates.height)
    });

    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardHeight(0);
    });

    return() => {
      showSub.remove();
      hideSub.remove();
    }
  }, []);
  return(
    <SafeAreaView>
      <KeyboardAvoidingView
        
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={keyboardHeight}>
          <ScrollView contentContainerStyle={styles.mainContainer} showsVerticalScrollIndicator={false}>
            <Text style={{
              fontSize: 25,
              fontFamily: "LeagueSpartan-SemiBold",
              textAlign: "center"
            }}>Your Profile</Text>
            <View style={styles.picWrapper}>
              <ImageBackground style={styles.profilePic} source={require("../../assets/profilepic.jpg")}></ImageBackground>
            </View>
            <Text style={{
              fontSize: 30,
              fontFamily: "LeagueSpartan-SemiBold",
              textAlign: "center"
            }}>Nico Vicencio</Text>
            <Text style={styles.label}>First Name</Text>
            <TextInput style={styles.input} value="Nico"></TextInput>

            <Text style={styles.label}>Last Name</Text>
            <TextInput style={styles.input} value="Vicencio"></TextInput>

            <Text style={styles.label}>Email address</Text>
            <TextInput style={styles.input} value="sample@gmail.com"></TextInput>

            <Text style={styles.label}>Contact Number</Text>
            <TextInput style={styles.input} value="09991234567"></TextInput>

            <Text style={styles.label}>Pets</Text>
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

            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Text style={{
                fontSize: 20,
                fontFamily: "LeagueSpartan-SemiBold",
                color: "#FFF",
                textAlign: "center"
              }}>Log Out</Text>
            </TouchableOpacity>
          </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 100,
    gap: 20,
  },

  picWrapper: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 5,
    borderColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    alignSelf: "center"
  },

  profilePic: {
    width: 200,
    height: 200,
    borderRadius: 100,
    overflow: "hidden",
  },

  label: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold"
  },

  input: {
    backgroundColor: "#dededeff",
    padding: 10,
    borderRadius: 10,
    height: 50,
    fontSize: 20,
    fontFamily: "LeagueSpartan-Regular",
    borderWidth: 2,
    borderColor: "#c0c0c0ff"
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

  petImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: "#ffffffff"
  },

  logoutBtn: {
    backgroundColor: "#ff4747ff",
    padding: 20,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#FFF"
  }
});