/**
 * @module Login
 * @description This module renders the login screen for guest user registration/login.
 * The component includes a Google sign-in button, displays the app brand, and shows an illustration.
 * It leverages Clerk's SSO for authentication and integrates with Expo for font loading and app loading.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from '../../styles/login/auth.styles'
import { COLORS } from '../../constants/theme'
import { Ionicons } from '@expo/vector-icons';
import { useSSO } from '@clerk/clerk-expo';
import AppLoading from 'expo-app-loading';
import { useFonts } from 'expo-font';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useAuth } from '@clerk/clerk-expo';
import { Snackbar } from 'react-native-paper';

import { createUser } from '../../api/login/user';

/**
 * @function login
 * Login component that renders the guest user registration/login screen.
 *
 * @description 
 * This component performs the following tasks:
 * - Loads custom fonts using Expo's `useFonts` hook.
 * - Displays a loading screen until fonts are loaded.
 * - Implements Google Single Sign-On (SSO) flow using Clerk.
 *
 * @returns {JSX.Element} A React element representing the login screen.
 */
export default function Login() {

  const { startSSOFlow } = useSSO();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [pressedLogin, setPressedLogin] = useState(false);
  const [callMade, setCallMade] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  const [fontsLoaded] = useFonts({
    'LeckerliOne-Medium': require('../../assets/fonts/LeckerliOne-Regular.ttf'),
    'ABeeZee-Medium': require('../../assets/fonts/ABeeZee-Regular.ttf'),
    'ABeeZee-Italic': require('../../assets/fonts/ABeeZee-Italic.ttf'),
  });


  useEffect(() => {
    const handleUserCreation = async () => {
      if (isSignedIn && isLoaded && pressedLogin && !callMade) {
        try {
          const token = await getToken();
          await createUser(token);
          setCallMade(true);
        } catch (error) {
          setSnackbarVisible(true);
        }
      }
    };

    handleUserCreation();
  }, [isLoaded, isSignedIn, pressedLogin]);

  /**
   * @async
   * @function handleGoogleSignIn
  * Handles the Google Sign-In process.
  *
  * @description
  * This asynchronous function initiates the SSO flow for Google authentication.
  * Upon successful authentication, it activates the session and redirects the user to the main tabs route.
  * In case of any error during the OAuth process, a snackbar appears.
  *
  * @returns {Promise<void>} A promise that resolves when the sign-in process is complete.
  */
  const handleGoogleSignIn = async () => {
    try {
      const { createdSessionId, setActive } = await startSSOFlow({ strategy: "oauth_google" })

      if (setActive && createdSessionId) {
        setActive({ session: createdSessionId });
        setPressedLogin(true);
      }
    } catch (error) {
      setSnackbarVisible(true)
    }
  };

  if (!fontsLoaded) {
    return (
      <View testID="app-loading">
        <AppLoading />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/*Brand section*/}
      <View style={styles.brandSection}>
        <View style={styles.logoContainer}>
          <FontAwesome name="language" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.appName}>What An Idiom!</Text>
      </View>

      {/*Illustration section*/}
      <View style={styles.illustrationContainer}>
        <Image
          source={require('../../assets/images/auth/auth-new.png')}
          style={styles.illustration}
          resizeMode="contain"
        />
      </View>

      {/*Login section*/}
      <View style={styles.loginSection}>
        <TouchableOpacity
          style={styles.googleButton}
          onPress={handleGoogleSignIn}
          activeOpacity={0.9}
        >
          <View style={styles.googleIconContainer}>
            <Ionicons name="logo-google" size={20} color={COLORS.surface} />
          </View>
          <Text style={styles.googleButtonText}>Continue with Google</Text>
        </TouchableOpacity>

        <Text style={styles.termsText}>
          By continuing, you agree to our Terms and Privacy Policy
        </Text>
      </View>

      {/*Snackbar to show error message*/}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={5000}
        action={{
          label: 'Close',
          onPress: () => setSnackbarVisible(false),
          textColor: COLORS.error
        }}
        style={{ backgroundColor: COLORS.secondary }}
      >
        Error during user creation.
      </Snackbar>
    </View>
  );
};