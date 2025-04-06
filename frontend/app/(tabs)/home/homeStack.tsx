import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './home';         
import IdiomDetail from './idiomDetail'; 

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HomeMain" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="IdiomDetail" component={IdiomDetail} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
