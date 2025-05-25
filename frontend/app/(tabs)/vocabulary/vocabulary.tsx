/**
 * @module Vocabulary
 * @description This module renders the vocabulary screen where users can view a list of idioms
 * they have added to their favorites. The screen fetches data from the backend and displays a preview list of idioms,
 * along with navigation options to view all idioms or detailed information for a specific idiom.
 * 
 * It includes logic for fetching idioms, handling loading state, and providing navigation for idiom details.
 */
import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, Image, TouchableOpacity, Modal } from 'react-native';
import { Appbar, Text, Card, Button, FAB, Portal, TextInput, Snackbar } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { styles } from '../../../styles/vocabulary/vocabulary.styles';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@clerk/clerk-expo';
import { getVocabulary } from '../../../api/home/vocabulary';
import { createCollection } from '../../../api/home/collection';
import { Idiom } from '@/types/vocabulary/idiom';
import { isLoading } from 'expo-font';
import { useIsFocused } from '@react-navigation/native';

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
 * - Allow users to create new idiom collections via a modal.
 * - Shows feedback messages using a Snackbar.
 * 
 * @param {VocabularyScreenNavigationProp} navigation - React Navigation prop for stack navigation.
 * @returns {JSX.Element} A React element that represents the vocabulary list screen.
 */
export default function Vocabulary({ navigation }: { navigation: VocabularyScreenNavigationProp }) {
  const [vocabulary, setVocabulary] = useState<Idiom[]>([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();
  const [modalVisible, setModalVisible] = useState(false);
  const [collectionName, setCollectionName] = useState('');
  const [isPublic, setIsPublic] = useState(true); // true = public, false = private
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isCreatingCollection, setIsCreatingCollection] = useState(false);
  const [isError, setIsError] = useState(false);
  const isFocused = useIsFocused();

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

  const handleCreateCollection = async () => {

    try {
      const token = await getToken();
      if (!collectionName) {
        setSnackbarMessage('Please enter a collection name!');
        setIsError(true);
        setSnackbarVisible(true);

        return;
      }

      setIsCreatingCollection(true);

      console.log("Creating collection with name:", collectionName, "Visibility:", isPublic);
      await createCollection(token, collectionName, isPublic, 'eng', 'ita');

      setSnackbarMessage('Collection created successfully!');
      setIsError(false);
      setSnackbarVisible(true);

      setModalVisible(false);
      setCollectionName('');
    } catch (error) {
      setSnackbarMessage('Something went wrong while creating the collection.');
      setIsError(true);
      setSnackbarVisible(true);

    } finally {
      setIsCreatingCollection(false);
    }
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
      {/* FAB Button */}
      {isFocused && (
        <Portal>
          <FAB
            style={styles.fabButton}
            onPress={() => setModalVisible(true)}
            icon="plus"
            color={COLORS.background}
          />
        </Portal>
      )}
      
      <Modal
        transparent={true}
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContainerInner}>
            <Text variant='headlineSmall' style={{ marginBottom: 16 }}>Create Collection</Text>

            {/* Collection Name Input */}
            <Text variant="titleMedium" style={{ marginBottom: 6 }}>Collection Name</Text>
            <TextInput
              placeholder="Enter collection name"
              value={collectionName}
              onChangeText={setCollectionName}
              mode="outlined"
              style={{
              }}
            />

            {/* Visibility Selector */}
            <Text variant="titleMedium" style={{ marginBottom: 6, marginTop: 25 }}>Visibility</Text>
            <View style={{ flexDirection: 'row', marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => setIsPublic(true)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 16,
                  borderRadius: 20,
                  backgroundColor: isPublic ? COLORS.primary : COLORS.evenLighter,
                  borderWidth: isPublic === false ? 1 : 0,
                  borderColor: isPublic === false ? COLORS.myGrey : COLORS.primary,
                  marginRight: 8,
                }}
              >
                <Text style={{ color: isPublic ? COLORS.background : COLORS.myGrey }}>Public</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setIsPublic(false)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 16,
                  borderRadius: 20,
                  backgroundColor: isPublic === false ? COLORS.primary : COLORS.evenLighter,
                  borderWidth: isPublic === true ? 1 : 0,
                  borderColor: isPublic === false ? COLORS.primary : COLORS.myGrey,
                }}
              >
                <Text style={{ color: isPublic === false ? COLORS.background : COLORS.myGrey }}>Private</Text>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View style={styles.modalActionButtons}>
              <Button mode="outlined" onPress={() => setModalVisible(false)}>
                Close
              </Button>
              <Button
                mode="contained"
                disabled={isCreatingCollection}
                onPress={async () => { handleCreateCollection() }}
              >
                {isCreatingCollection ? (
                  <ActivityIndicator size="small" color={COLORS.lighter} />
                ) : (
                  "Confirm"
                )}
              </Button>
            </View>
          </View>
        </View>
      </Modal>

      <Portal>
        {/* Snackbar for feedback messages */}
        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          duration={5000}
          action={{
            label: 'Close',
            onPress: () => setSnackbarVisible(false),
            textColor: COLORS.background,
          }}
          style={{ backgroundColor: isError ? COLORS.error : COLORS.primary, marginBottom: "20%" }}
        >
          <Text style={{ color: COLORS.lighter }}>{snackbarMessage}</Text>
        </Snackbar>

      </Portal>

    </View>
  );
}
