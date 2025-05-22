/**
 * @module IdiomDetail
 * @description This module renders the detailed view of an idiom including its translation and context usage.
 * The component fetches protected data using an authenticated Clerk session and conditionally displays the idiom’s
 * validity and verified status. UI elements include chips, translation cards, and context phrases.
 */
import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { Appbar, Text, Card, Chip, Button } from 'react-native-paper';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../styles/home/idiomDetail.styles';
import { styles as homeStyles } from '../../../styles/home/home.styles';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '@clerk/clerk-expo';
import { Snackbar } from 'react-native-paper';

import ErrorView from './error';

import { Translation } from '@/types';

import { fetchMoreContexts, fetchTranslation } from '../../../api/home/translation';
import { addIdiomVocabulary } from '../../../api/home/vocabulary';
import { Idiom } from '@/types/vocabulary/idiom';

/**
 * @function IdiomDetail
 * @description
 * Renders detailed information about a specific idiom passed via navigation params.
 *
 * It performs the following tasks:
 * - Retrieves the idiom and checks for authentication using Clerk.
 * - Fetches idiom translations and context phrases from the backend.
 * - Allows to fetch more context phrases from the backend.
 * - Allows to mark an idiom as favorite
 * - Displays validation and verified status via UI chips.
 * - Renders error screen if idiom is invalid.
 *
 * @returns {JSX.Element} A React component rendering idiom details or a loading/error state.
 */
export default function IdiomDetail() {
  const navigation = useNavigation();
  const route = useRoute();

  //const { idiom } = route.params as { idiom: string };
  const { idiom, idiomIndex, source } = route.params as {
    idiom: Idiom | string;
    idiomIndex?: number;
    source?: string;
  };
  const idiomText = typeof idiom === 'string' ? idiom : idiom.idiom;

  const [normalizedIdiom, setNormalizedIdiom] = useState<string>("");
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [additionalContexts, setAdditionalContexts] = useState<Translation[]>([]);
  const [isValidIdiom, setIsValidIdiom] = useState<boolean>(true);
  const [isVerifiedIdiom, setIsVerifiedIdiom] = useState<boolean>(true);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLoadingMoreContexts, setIsLoadingMoreContexts] = useState(false);
  const [isUpdatingFavorite, setIsUpdatingFavorite] = useState(false);
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  /**
   * @description
   * useEffect to fetch idiom translation data from the server once auth is loaded and user is signed in.
   * Sets translation data, idiom validity, and verification flags based on the server response.
   */
  useEffect(() => {
    const loadTranslation = async () => {
      try {
        if (!isLoaded || !isSignedIn || !idiom) return;

        const token = await getToken();

        if (typeof idiom === 'string') {
          const jsonData = await fetchTranslation(idiom, token);

          if (jsonData.isIdiom && !jsonData.isOffensive) {
            setNormalizedIdiom(jsonData.idiom);
            setTranslations(jsonData.translations);
            setIsValidIdiom(true);
          } else {
            setIsValidIdiom(false);
          }

          setIsVerifiedIdiom(jsonData.isIdiomVerified);
          setIsFavorite(jsonData.favorite);
        } else {
          // idiom was passed as full object (from vocabulary)
          setNormalizedIdiom(idiom.idiom);
          setTranslations(idiom.translations);
          setIsValidIdiom(true);
          setIsVerifiedIdiom(idiom.isIdiomVerified);
          setIsFavorite(true); // You can pass the actual value too
        }
      } catch (error) {
        setSnackbarVisible(true);
      } finally {
        setLoading(false);
      }
    };

    loadTranslation();
  }, [isLoaded, isSignedIn, idiom]);


  if (loading) {
    return (
      <ActivityIndicator
        testID="loading-indicator"
        size="large"
        color={COLORS.primary}
      />
    );
  }

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleSubmitContex = async () => {
    setIsLoadingMoreContexts(true); // Show loading indicator
    try {
      const context = {
        idiom: normalizedIdiom,
        currentTranslations: translations,
      };
      const token = await getToken();
      const response = await fetchMoreContexts(JSON.stringify(context), token);
      setAdditionalContexts(response);
    } catch (error) {
      console.error("Error fetching more contexts:", error);
    } finally {
      setIsLoadingMoreContexts(false); // Hide loading indicator
    }
  };

  const handleSubmitFavorite = async () => {
    try {
      setIsUpdatingFavorite(true);
      const context = {
        idiom: normalizedIdiom,
        sourceLanguage: "eng",
        targetLanguage: "ita",
        translations: translations,
      };
      const token = await getToken();
      const response = await addIdiomVocabulary(JSON.stringify(context), token);
      setIsFavorite(response.favorite);
    } catch (error) {
      console.error("Error setting favorite idiom:", error);
    } finally {
      setIsUpdatingFavorite(false);
    }
  };

  {/*Render the verified chip if the idiom is verified*/ }
  const renderVerifiedChip = () => {
    if (isVerifiedIdiom) {
      return (
        <Chip mode="outlined" style={styles.chipVerified} textStyle={styles.chipVerifiedText}>
          Verified
        </Chip>
      );
    }
    return null;
  };

  const BackButton = React.memo(() => (
    <Appbar.Action
      testID="back-button"
      icon={({ size, color }) => (
        <AntDesign name="arrowleft" size={24} color={COLORS.secondary} />
      )}
      onPress={handleBackPress}
    />
  ));

  const RestoreButton = React.memo(() => (
    <Appbar.Action
      icon={({ size, color }) => (
        <MaterialCommunityIcons
          name="restore"
          size={25}
          color={COLORS.secondary}
        />
      )}
    />
  ));

  const BookmarkButton = React.memo(() => (
    <Appbar.Action
      icon={({ size, color }) => (
        <MaterialCommunityIcons
          name="bookmark-box-multiple-outline"
          size={24}
          color={COLORS.secondary}
        />
      )}
    />
  ));

  return (
    <>
      {/* AppBar header component */}
      <Appbar.Header style={{ backgroundColor: COLORS.lighter }}>
        <BackButton />
        <Appbar.Content title="" />

        {isValidIdiom && (
          <>
            <RestoreButton />
            <View style={{ width: 50, alignItems: 'center', justifyContent: 'center' }}>
              {isUpdatingFavorite ? (
                <ActivityIndicator testID="favorite-spinner" size="small" color={COLORS.myGrey} />
              ) : (
                <Appbar.Action
                  icon={({ size, color }) => (
                    <AntDesign
                      testID="favorite-icon"
                      name={isFavorite ? "star" : "staro"}
                      size={24}
                      color={isFavorite ? COLORS.lightBulb : COLORS.secondary}
                      style={{ top: -1 }}
                    />
                  )}
                  onPress={() => handleSubmitFavorite()}
                />
              )}
            </View>
            <BookmarkButton />
          </>
        )}
      </Appbar.Header>

      {/* Main content section */}
      <ScrollView style={{ flex: 1, backgroundColor: COLORS.lighter }}>
        <View style={{ padding: 20, gap: 20 }}>
          {!isValidIdiom ? (
            <View>
              <ErrorView idiom={idiomText} />
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Chip mode="outlined" style={styles.chipLanguage} textStyle={styles.chipLanguageText}>
                  English
                </Chip>
                {renderVerifiedChip()}
              </View>

              <View style={{ paddingTop: 10 }}>
                <Text variant="headlineMedium" style={styles.idiomText}>
                  {normalizedIdiom}
                </Text>
              </View>
              <View style={styles.onSubmitSeparationBar} />

              <View style={{ gap: 10, marginTop: 40 }}>
                <View style={{ flexDirection: 'row' }}>
                  <Chip mode="outlined" style={styles.chipLanguage} textStyle={styles.chipLanguageText}>
                    Italian
                  </Chip>
                </View>
                <View style={{ paddingTop: 10 }}>
                  {translations.map((item, index) => (
                    <View key={index} style={{ marginBottom: 10 }}>
                      <Text variant="headlineMedium" style={styles.translationText}>
                        • {item.translation}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <Card mode="outlined" style={{ borderColor: COLORS.primary }}>
                <Card.Content>
                  <View style={{ flexDirection: 'row', left: '-1%' }}>
                    <Chip mode="outlined" style={styles.chipContextPhrases} textStyle={styles.chipContextPhrasesText}>
                      Context phrases
                    </Chip>
                  </View>
                  <View style={{ marginTop: '5%' }}>
                    {translations.map((item, index) => {
                      const renderWithHighlights = (text: string) => {
                        const parts = text.split(/(<<.*?>>)/g);
                        return parts.map((part: string, idx: number) => {
                          if (part.startsWith("<<") && part.endsWith(">>")) {
                            const highlighted = part.slice(2, -2); // Remove << and >>
                            return (
                              <Text key={idx} style={styles.highlightedText}>
                                {highlighted}
                              </Text>
                            );
                          } else {
                            return <Text key={idx} style={styles.partText}>{part}</Text>;
                          }
                        });
                      };

                      return (
                        <View key={index} style={styles.examplesView}>
                          <View style={{
                            width: 4,
                            backgroundColor: COLORS.primary,
                            opacity: 0.5,
                            marginRight: 10,
                            borderRadius: 100,
                          }} />
                          <View style={{ flex: 1 }}>
                            <Text variant="bodyLarge" style={styles.examplePhraseSourceLanguage}>
                              {renderWithHighlights(item.examplePhraseSourceLanguage)}
                            </Text>
                            <Text variant="bodyLarge" style={styles.examplePhraseTargetLanguage}>
                              {renderWithHighlights(item.examplePhraseTargetLanguage)}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                  <View style={{ marginTop: '5%' }}>
                    {additionalContexts.map((item, index) => {
                      const renderWithHighlights = (text: string) => {
                        const parts = text.split(/(<<.*?>>)/g);
                        return parts.map((part: string, idx: number) => {
                          if (part.startsWith("<<") && part.endsWith(">>")) {
                            const highlighted = part.slice(2, -2); // Remove << and >>
                            return (
                              <Text key={idx} style={styles.highlightedText}>
                                {highlighted}
                              </Text>
                            );
                          } else {
                            return <Text key={idx} style={styles.partText}>{part}</Text>;
                          }
                        });
                      };

                      return (
                        <View key={index} style={styles.examplesView}>
                          <View style={{
                            width: 4,
                            backgroundColor: COLORS.primary,
                            opacity: 0.5,
                            marginRight: 10,
                            borderRadius: 100,
                          }} />
                          <View style={{ flex: 1 }}>
                            <Text variant="bodyLarge" style={styles.examplePhraseSourceLanguage}>
                              {renderWithHighlights(item.examplePhraseSourceLanguage)}
                            </Text>
                            <Text variant="bodyLarge" style={styles.examplePhraseTargetLanguage}>
                              {renderWithHighlights(item.examplePhraseTargetLanguage)}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </Card.Content>
              </Card>
              {additionalContexts.length == 0 && (
                <View style={homeStyles.searchButton}>
                  <Button
                    mode="contained"
                    buttonColor={COLORS.primary}
                    labelStyle={{ fontFamily: 'ABeeZee-Medium' }}
                    onPress={handleSubmitContex}
                    disabled={isLoadingMoreContexts} // Disable button while loading
                  >
                    {isLoadingMoreContexts ? (
                      <ActivityIndicator size="small" color={COLORS.lighter} />
                    ) : (
                      "More context phrases"
                    )}
                  </Button>
                </View>
              )}
            </View>
          )}
        </View>

        {/*Snackbar to show error message*/}
        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          duration={5000}
          action={{
            label: 'Close',
            onPress: () => setSnackbarVisible(false),
            textColor: COLORS.error,
          }}
          style={{ backgroundColor: COLORS.secondary }}
        >
          <Text style={{ color: COLORS.lighter }}>Error during the translation!{'\n'}Please try later</Text>
        </Snackbar>
      </ScrollView>
    </>
  );
}
