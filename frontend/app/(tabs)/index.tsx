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
import { COLORS } from '@/constants/theme';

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
  const [token, setToken] = useState<string>('');
  const { isLoaded, isSignedIn, getToken } = useAuth();

  useEffect(() => {
    const retrieveToken = async () => {
      try {
        if (isSignedIn && isLoaded) {
          const clerkToken = await getToken();
          setLoading(false);
          setToken(clerkToken!);
        }
      } catch (error) {
        console.log("Error:", error);
      }
    };

    retrieveToken();
  }, [isLoaded, isSignedIn]);


  return (
    <View style={styles.container}>
      {/*
        <Text>Text fetched from Vercel:</Text>
        <Text>{data}</Text>
        <SignOutButton />*/
      }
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