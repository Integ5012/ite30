import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import React from 'react';
import { Platform } from 'react-native'; // ← ADD THIS IMPORT

// Import screens
import Home from "../screens/Home";
import Profile from "../screens/Profile";
import VetDetails from '../screens/VetDetails';
import BookingScreen from '../screens/BookingScreen';
import AddPetScreen from '../screens/AddPetScreen';
import AIChatScreen from '../screens/AIChatScreen';
import BookingHistory from '../screens/BookingHistory';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeScreen" component={Home} options={{ unmountOnBlur: false }} />
      <HomeStack.Screen name="VetDetails" component={VetDetails} options={{ unmountOnBlur: false }} />
      <HomeStack.Screen name="BookingScreen" component={BookingScreen} options={{ unmountOnBlur: false }} />
      <HomeStack.Screen name="AddPet" component={AddPetScreen} options={{ unmountOnBlur: false }} />
      <HomeStack.Screen name="AIChat" component={AIChatScreen} options={{ unmountOnBlur: false }} />
      <HomeStack.Screen name="BookingHistory" component={BookingHistory} options={{ unmountOnBlur: false }} />
    </HomeStack.Navigator>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: Platform.OS === 'ios' ? 75 : 60, // Changed from "10%"
          backgroundColor: '#FFF',
          borderTopWidth: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        tabBarItemStyle: {
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 10,
        },
        tabBarLabelStyle: {
          fontSize: 14,
          fontFamily: "LeagueSpartan-SemiBold",
          marginTop: 4,
        },
        tabBarIcon: ({ focused }) => {
          let iconName;
          if (route.name === "Home") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Profile") {
            iconName = focused ? "person" : "person-outline";
          }
          return <Ionicons name={iconName} size={28} color={focused ? "#DDB476" : "#888"} />;
        },
        tabBarActiveTintColor: "#DDB476",
        tabBarInactiveTintColor: "#888",
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackScreen}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? "HomeScreen";
          const hideTabBarOn = ["AIChat"];

          return {
            unmountOnBlur: false,
            tabBarStyle: hideTabBarOn.includes(routeName)
              ? { display: "none" }
              : {
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "10%",
                  backgroundColor: '#FFF',
                  borderTopWidth: 0,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: -2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 5,
                },
          };
        }}
      />

      <Tab.Screen
        name="Profile"
        component={Profile}
        options={{ 
          unmountOnBlur: false,
        }}
      />
    </Tab.Navigator>
  );
}