import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

export default function LoginScreen() {
  const [focusedInput, setFocusedInput] = useState(null);
  const [activeTab, setActiveTab] = useState("login");
  const navigation = useNavigation();

  const handleLogin = () => {
    navigation.navigate("Home");
  };
  const handleSignup = () => {
    navigation.navigate("Signup");
  };
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.outerBox} edges={[]}>
        <Image 
        source={require("../../assets/nestvet-mainlogo.png")}/>
        <View style={styles.options}>
          <TouchableOpacity onPress={() => setActiveTab("login")} style={styles.optionItem}>
            <Text style={[styles.optionsText, activeTab === "login" && styles.activeText]}>Log In</Text>
            {activeTab === "login" && <View style={styles.activeLine} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab("signup")} style={styles.optionItem}>
            <Text style={[styles.optionsText, activeTab === "signup" && styles.activeText]}>Sign Up</Text>
            {activeTab === "signup" && <View style={styles.activeLine} />}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
      <View style={[activeTab === "login" ? styles.form : styles.signupForm]}>
        {activeTab === "login" ? (<>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={ [styles.input, focusedInput === "email" && styles.inputFocused] }
            placeholder="Email Address"
            onFocus={() => setFocusedInput("email")}
            onBlur={() => setFocusedInput(null)}></TextInput>

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={ [styles.input, focusedInput === "password" && styles.inputFocused] }
              placeholder="Password"
              onFocus={() => setFocusedInput("password")}
              onBlur={() => setFocusedInput(null)}
              secureTextEntry></TextInput>
            
            <Text style={{
              fontSize: 15, 
              color: "#DDB476", 
              fontFamily: "LeagueSpartan-Regular"
              }}>Forgot Password?</Text>
            <TouchableOpacity style={styles.button} onPress={() => navigation.replace("MainTabs")}>
              <Text style={{color: "#FFF", fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center"}}>Log in</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.line}></View>
              <Text style={{fontSize: 15, textAlign: "center", fontFamily: "LeagueSpartan-Regular",}}>Or Login with</Text>
              <View style={styles.line}></View>
            </View>
            
            <View style={styles.altLogin}>
              <TouchableOpacity style={styles.altLoginBtn}>
                <Image style={{
                  width:20, 
                  height: 20}} source={require("../../assets/google.png")}/>
                <Text style={{
                  fontSize: 20, 
                  fontFamily: "LeagueSpartan-SemiBold"
                  }}>Google</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.altLoginBtn}>
                <Image style={{
                  width:20, 
                  height: 20, 
                  borderRadius: 30}} source={require("../../assets/facebook.png")}/>
                <Text style={{
                  fontSize: 20, 
                  fontFamily: "LeagueSpartan-SemiBold"
                  }}>Facebook</Text>
              </TouchableOpacity>
            </View>
        </>) : (<>
          <TouchableOpacity style={styles.button} onPress={handleSignup}>
            <Text style={{color: "#FFF", fontSize: 20, fontFamily: "LeagueSpartan-SemiBold", textAlign: "center"}}>Sign up with email</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.line}></View>
            <Text style={{fontSize: 15, textAlign: "center", fontFamily: "LeagueSpartan-Regular",}}>Or sign up with</Text>
            <View style={styles.line}></View>
          </View>

          <TouchableOpacity style={styles.altSignupBtn}>
            <Image style={{
              width:20, 
              height: 20}} source={require("../../assets/google.png")}/>
            <Text style={{
              fontSize: 20, 
              fontFamily: "LeagueSpartan-SemiBold"
              }}>Continue with Google</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.altSignupBtn}>
            <Image style={{
              width:20, 
              height: 20, 
              borderRadius: 30}} source={require("../../assets/facebook.png")}/>
            <Text style={{
              fontSize: 20, 
              fontFamily: "LeagueSpartan-SemiBold"
              }}>Continue with Facebook</Text>
          </TouchableOpacity>
        </>)}
        
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F2",
  },

  outerBox: {
    height: 350,
    width: "100%",
    backgroundColor: "#FFF",
    borderBottomRightRadius: 30,
    borderBottomLeftRadius: 30,
    // IOS shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    shadowRadius: 5.84,
    // Android shadow
    elevation: 5,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-end",
    
  },

  options: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
  },

  optionItem: {
    alignItems: "center",
    flex: 1,
  },

  optionsText: {
    fontFamily: "LeagueSpartan-SemiBold",
    fontSize: 23,
    padding: 10,
  },

  activeLine: {
    marginTop: 5,
    height: 3,
    width: 120,
    backgroundColor: "#DDB476",
    borderRadius: 2,
  },

  form: {
    paddingVertical: 20,
    paddingHorizontal: 40,
    gap: 20,
  },

  signupForm: {
    paddingVertical: 20,
    paddingHorizontal: 40,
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

  inputFocused: {
    borderBottomColor: "#99bbffff",
  },

  button: {
    backgroundColor: "#DDB476",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    
  },

  divider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  line: {
    height: 2,
    width: 120,
    backgroundColor: "#c7c7c7ff",
    
  },

  altLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    paddingHorizontal: 20,
    gap: 20,
    width: "100%",
  },

  altLoginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    backgroundColor: "#c4c4c4ff",
    borderRadius: 30,
    paddingVertical: 20,
    width: "55%",
    gap: 10,
  },

  altSignupBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent:"center",
    backgroundColor: "#c4c4c4ff",
    borderRadius: 30,
    paddingVertical: 20,
    width: "100%",
    gap: 10,
  }

});
