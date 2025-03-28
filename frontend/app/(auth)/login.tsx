import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from '../../styles/auth.styles'
import { COLORS } from '../../constants/theme'
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'
import { useSSO } from '@clerk/clerk-expo';

import AppLoading from 'expo-app-loading';
import { useFonts } from 'expo-font';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function login() {

  const {startSSOFlow} = useSSO();
  const router = useRouter();

  const [fontsLoaded] = useFonts({
    'LeckerliOne-Medium': require('../../assets/fonts/LeckerliOne-Regular.ttf'),
  });

  if (!fontsLoaded) {
    return <AppLoading />;
  }

  const handleGoogleSignIn = async () => {
    try {
      const {createdSessionId, setActive} = await startSSOFlow({strategy: "oauth_google"})

      if(setActive && createdSessionId) {
        setActive({ session: createdSessionId });
        router.replace("/(tabs)")
      }
    } catch (error) {
      console.log("OAuth error:", error);
    }
  };

  return (
    <View style={styles.container}>
      {/*BRAND SECTION*/}
      <View style={styles.brandSection}>
        <View style={styles.logoContainer}>
          <FontAwesome name="language" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.appName}>What An Idiom!</Text>
      </View>

      {/*ILLUSTRATION*/}
      <View style={styles.illustrationContainer}>
        <Image 
          source={require('../../assets/images/auth-new.png')}
          style={styles.illustration}
          resizeMode="contain"
        />
      </View>

      {/*LOGIN SECTION*/}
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
    </View>
  );
};