/**
 * @module Vocabulary
 * @description This module renders the vocabulary screen where users can view a list of idioms
 * they have added to their favorites. The screen fetches data from the backend and displays a preview list of idioms,
 * along with navigation options to view all idioms or detailed information for a specific idiom.
 * 
 * It includes logic for fetching idioms, handling loading state, and providing navigation for idiom details.
 */
import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Button } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { styles } from '../../../styles/vocabulary/vocabulary.styles';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@clerk/clerk-expo';
import { getVocabulary } from '../../../api/home/vocabulary';
import { Idiom } from '@/types/vocabulary/idiom';

type VocabularyScreenNavigationProp = NativeStackNavigationProp<any, any>;

/**
 * @function Vocabulary
 * @description
 * Main component that renders the vocabulary screen. This component:
 * - Fetches idioms from the backend API.
 * - Displays a loading indicator while fetching.
 * - Shows an illustration if no idioms are favorited.
 * - Renders a preview of the top 4 idioms.
 * - Allows navigation to a detailed idiom screen.
 * - Offers navigation to the full idioms list.
 * 
 * @param {VocabularyScreenNavigationProp} navigation - React Navigation prop for stack navigation.
 * @returns {JSX.Element} A React element that represents the vocabulary list screen.
 */
export default function Vocabulary({ navigation }: { navigation: VocabularyScreenNavigationProp }) {
  const [vocabulary, setVocabulary] = useState<Idiom[]>([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();

  {/* Fetches vocabulary data from API using user token and updates state.*/ }
  const handleFetch = async () => {
    try {
      const token = await getToken();
      const response = await getVocabulary(token, "eng", "ita");
      setVocabulary(response);

      console.log("Vocabulary fetched successfully:\n", JSON.stringify(response, null, 2));
    } catch (error) {
      console.error("Error fetching vocabulary:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetch();

  }, []);

  /**
  * Navigate to the Idiom Detail screen.
  * @param {Idiom} idiom - Selected idiom object.
  * @param {number} index - Index of the idiom in the vocabulary list.
  */
  const handleIdiomPress = (idiom: Idiom, index: number) => {
    navigation.navigate('IdiomDetail', {
      idiom,
      idiomIndex: index,
      source: 'vocabulary'
    });
  };

  const handleLoadAllPress = () => {
    navigation.navigate('AllIdioms', {
      source: 'vocabulary',
      totalIdioms: vocabulary.length,
      idioms: vocabulary,
    });
  };


  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12 }}>Loading vocabulary...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Header */}
      <Appbar.Header style={{ backgroundColor: COLORS.background }}>
        <Appbar.Content
          title="Vocabulary"
          titleStyle={[styles.headerTitle]}
        />
      </Appbar.Header>


      {vocabulary.length === 0 ? (
        <View style={styles.illustrationContainer}>
          {/* Empty State Illustration */}

          <Image
            source={require('../../../assets/images/vocabulary/noIdioms.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
          <Text variant="headlineSmall" style={styles.noIdiomsText}>
            Oops... you haven't added any favorite idioms yet!
          </Text>
        </View>
      ) : (
        <>

          <ScrollView contentContainerStyle={{ paddingHorizontal: 22 }}>
            {/* Vocabulary Preview List */}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={styles.sectionTitle}>Idioms</Text>
            </View>

            <Card style={styles.idiomCard}>
              <Card.Content>
                {vocabulary.slice(0, 4).map((item, idx) => (
                  <TouchableOpacity
                    key={item.idiom}
                    onPress={() => handleIdiomPress(item, idx)}
                    activeOpacity={0.7}
                    style={styles.idiomRow}
                  >
                    <View style={styles.singleIdiom} />
                    <Text style={styles.idiomText}>{item.idiom}</Text>
                    <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginRight: 8 }} solid />
                  </TouchableOpacity>
                ))}
              </Card.Content>
            </Card>

            <Button
              mode="contained"
              buttonColor={COLORS.primary}
              labelStyle={{ fontFamily: 'ABeeZee-Medium' }}
              style={styles.loadAllButton}
              onPress={handleLoadAllPress}
              contentStyle={{ flexDirection: 'row-reverse' }}
              icon={({ size, color }) => (
                <FontAwesome6
                  name="arrow-right"
                  size={size}
                  color={color}
                />
              )}>
              Load all
            </Button>
          </ScrollView>
        </>
      )}
    </View>
  );
}
