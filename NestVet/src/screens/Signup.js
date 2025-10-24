import { View, StyleSheet, TouchableOpacity, TextInput, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

export default function Signup() {
  const navigation = useNavigation();
  const handleSignup = () => {
    navigation.navigate("Home");
  }
  return(
    <SafeAreaView style={styles.container}>
      <TouchableOpacity>
      </TouchableOpacity>
      <Text style={{fontSize: 50, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center", marginBottom: 35}}>Sign Up</Text>
      <View style={styles.name}>
        <View style={styles.nameContainer}>
          <Text style={styles.label}>First Name</Text>
          <TextInput style={styles.input}></TextInput>
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.label}>Last Name</Text>
          <TextInput style={styles.input}></TextInput>
        </View>
      </View>

      <Text style={styles.label}>Email address</Text>
      <TextInput style={styles.input} placeholder="Enter your email address"></TextInput>

      <Text style={styles.label}>Password</Text>
      <TextInput style={styles.input} placeholder="Enter your password" secureTextEntry></TextInput>

      <Text style={styles.label}>Confirm password</Text>
      <TextInput style={styles.input} placeholder="Confirm your password" secureTextEntry></TextInput>

      <TouchableOpacity style={styles.button} onPress={handleSignup}>
        <Text style={{color: "#FFF", fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center"}}>Create Account</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 40,
    gap: 20,
    justifyContent: "center"
  },

  name: {
    flexDirection: "row",
    justifyContent: "space-between"
  },

  nameContainer: {
    width: "40%",
    gap: 20,
  },

  label: {
    fontSize: 20,
    fontFamily: "LeagueSpartan-SemiBold"
  },

  input: {
    fontFamily: "LeagueSpartan-Regular",
    fontSize: 20,
    borderBottomColor: "#6a6a6aff",
    borderBottomWidth: 2,
    paddingBottom: 2
  },

  button: {
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
  }
});