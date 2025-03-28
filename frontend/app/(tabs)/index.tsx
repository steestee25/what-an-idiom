/**
 * This is the main entry point of the application.
 * It exports functions for handling simple math operations.
 * @module
 * 
 * 
 */

/*import { Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Edit app/index.tsx to edit this screen.</Text>
    </View>
  );
}*/

import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import { useClerk } from '@clerk/clerk-expo';
import { useAuth } from '@clerk/clerk-expo';
import { useRouter } from "expo-router";
import { Button } from 'react-native';

const SignOutButton = () => {
  const { signOut } = useClerk();
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/(auth)/login");
    } catch (err) {
      console.error('Error signing out:', err);
    }
  };

  return (
    <Button title="Sign Out" onPress={handleSignOut} />
  );
};

const Index = () => {
  const [data, setData] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const { isLoaded, isSignedIn, getToken } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        //Usando Vercel (cloud)
        //const response = await fetch("https://prova-pipeline-2.vercel.app/db");
        
        //Usando il server locale (trovare ip, con linux: ifconfig, con windows: ipconfig)
        //const response = await fetch("http://192.168.1.66:3000/dummy");

        /*Usando il server locale su un endpoint protetto
        const token = await getToken();
        const response = await fetch("http://192.168.1.66:3000/protected", {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });*/
        
        //Usando il server locale su un endpoint protetto
        const token = await getToken();
        const response = await fetch("https://backend-theta-hazel-49.vercel.app/gemini/example/sharpest%20tool%20in%20the%20shed", {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error("Network response was not ok");
        }
        
        const jsonData = await response.json();
        setData(JSON.stringify(jsonData, null, 2));
      } catch (error) {
        console.log("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isLoaded, isSignedIn]);

  if (loading) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  return (
    <View style={styles.container}>
      <Text>Text fetched from Vercel:</Text>
      <Text>{data}</Text>
      <SignOutButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  }
});

export default Index;