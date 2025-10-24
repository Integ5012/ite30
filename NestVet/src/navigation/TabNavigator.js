import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome, Ionicons } from '@expo/vector-icons';

import Home from "../screens/Home";
import Profile from "../screens/Profile";

const Tab = createBottomTabNavigator();

export default function TabNavigator(){
  return(
    <Tab.Navigator 
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#DDB476",
        tabBarInactiveTintColor: "#888",
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontSize: 16,
          fontFamily: "LeagueSpartan-SemiBold",
          marginTop: 10
        },
        tabBarStyle: {
          position: "absolute",
          bottom: 0,
          backgroundColor: "#FFF",
          borderTopWidth: 0,
          height: 90,
          paddingTop: 10
        },
        tabBarItemStyle: {
          alignItems: "center",
          justifyContent: "center"
        },
        tabBarIcon: ({ focused }) => {
          let iconName;

          if (route.name === "Home") iconName = focused ? "home" : "home-outline";
          else if (route.name === "Profile") iconName = focused ? "person" : "person-outline";

          return <Ionicons name={iconName} size={28} color={focused ? "#DDB476" : "#888"}/>;
        },
      })}>
      <Tab.Screen name="Home" component={Home}/>
      <Tab.Screen name="Profile" component={Profile}/>

    </Tab.Navigator>
  );
}