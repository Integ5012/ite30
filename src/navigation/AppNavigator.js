import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import Signup from '../screens/Signup';
import TabNavigator from './TabNavigator';
import AdminTabNavigator from './AdminStackScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} options={{unmountOnBlur: false}}/>
      <Stack.Screen name="Signup" component={Signup} options={{unmountOnBlur: false}}/>
      <Stack.Screen name="MainTabs" component={TabNavigator} options={{unmountOnBlur: false}}/>
      <Stack.Screen name="AdminTabs" component={AdminTabNavigator} options={{unmountOnBlur: false}}/>
    </Stack.Navigator>
  );
}