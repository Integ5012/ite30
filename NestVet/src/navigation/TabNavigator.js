import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome, Ionicons } from '@expo/vector-icons';

import Home from "../screens/Home";
import Profile from "../screens/Profile";
import VetDetails from '../screens/VetDetails';
import BookingScreen from '../screens/BookingScreen';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
function HomeStackScreen(){
  return(
    <HomeStack.Navigator screenOptions={{headerShown: false}}>
      <HomeStack.Screen name="Home" component={Home} options={{unmountOnBlur: false}}/>
      <HomeStack.Screen name="VetDetails" component={VetDetails} options={{unmountOnBlur: false}}/>
      <HomeStack.Screen name="BookingScreen" component={BookingScreen} options={{unmountOnBlur: false}}/>
    </HomeStack.Navigator>
  );
}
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
      <Tab.Screen name="Home" component={HomeStackScreen} options={{unmountOnBlur: false}}/>
      <Tab.Screen name="Profile" component={Profile} options={{unmountOnBlur: false}}/>
    </Tab.Navigator>
  );
}