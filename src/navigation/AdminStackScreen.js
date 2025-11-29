import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform } from 'react-native'; // ← ADD THIS IMPORT

// Import admin screens
import AdminDashboard from '../screens/admin/AdminDashboard';
import ManageAppointments from '../screens/admin/ManageAppointments';
import ManageServices from '../screens/admin/ManageServices';
import ClinicSettings from '../screens/admin/ClinicSettings';
import ManageAdminRequests from '../screens/admin/ManageAdminRequests';

const Tab = createBottomTabNavigator();
const AdminStack = createNativeStackNavigator();

// Admin Stack Navigator (for nested screens)
function AdminStackScreen() {
  return (
    <AdminStack.Navigator screenOptions={{ headerShown: false }}>
      <AdminStack.Screen 
        name="Dashboard" 
        component={AdminDashboard} 
        options={{ unmountOnBlur: false }}
      />
      <AdminStack.Screen 
        name="ManageAppointments" 
        component={ManageAppointments} 
        options={{ unmountOnBlur: false }}
      />
      <AdminStack.Screen 
        name="ManageServices" 
        component={ManageServices} 
        options={{ unmountOnBlur: false }}
      />
      <AdminStack.Screen 
        name="ClinicSettings" 
        component={ClinicSettings} 
        options={{ unmountOnBlur: false }}
      />
      <AdminStack.Screen 
        name="ManageAdminRequests" 
        component={ManageAdminRequests} 
        options={{ unmountOnBlur: false }}
      />
    </AdminStack.Navigator>
  );
}

export default function AdminTabNavigator() {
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
          
          if (route.name === "Admin") {
            iconName = focused ? "home" : "home-outline";
          } else if (route.name === "Appointments") {
            iconName = focused ? "calendar" : "calendar-outline";
          }
          
          return <Ionicons name={iconName} size={28} color={focused ? "#DDB476" : "#888"} />;
        },
        tabBarActiveTintColor: "#DDB476",
        tabBarInactiveTintColor: "#888",
      })}
    >
      <Tab.Screen 
        name="Admin" 
        component={AdminStackScreen} 
        options={{ 
          unmountOnBlur: false,
          tabBarLabel: 'Dashboard'
        }}
      />
      <Tab.Screen 
        name="Appointments" 
        component={ManageAppointments} 
        options={{ unmountOnBlur: false }}
      />
    </Tab.Navigator>
  );
}