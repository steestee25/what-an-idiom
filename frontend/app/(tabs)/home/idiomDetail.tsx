/**
 * @module IdiomDetail
 * @description This module renders the detailed view of an idiom including its translation and context usage.
 * The component fetches protected data using an authenticated Clerk session and conditionally displays the idiom’s
 * validity and verified status. UI elements include chips, translation cards, and context phrases.
 */import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { Appbar, Text, Card, Chip } from 'react-native-paper';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../styles/idiomDetail.styles';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '@clerk/clerk-expo';
import ErrorView from './error'

type Translation = {
    examplePhraseSourceLanguage: string;
    examplePhraseTargetLanguage: string;
    translation: string;
};

/**
 * @function IdiomDetail
 * @description
 * Renders detailed information about a specific idiom passed via navigation params.
 * It performs the following tasks:
 * - Retrieves the idiom and checks for authentication using Clerk.
 * - Fetches idiom translations and context phrases from the backend.
 * - Displays validation and verified status via UI chips.
 * - Renders error screen if idiom is invalid.
 *
 * @returns {JSX.Element} A React component rendering idiom details or a loading/error state.
 */
export default function IdiomDetail() {
    const navigation = useNavigation();
    const route = useRoute();
    const { idiom } = route.params as { idiom: string };

    const [translations, setTranslations] = useState<Translation[]>([]);
    const [isValidIdiom, setIsValidIdiom] = useState<boolean>(true);
    const [isVerifiedIdiom, setIsVerifiedIdiom] = useState<boolean>(true);
    const [loading, setLoading] = useState<boolean>(true);
    const { isLoaded, isSignedIn, getToken } = useAuth();

     /**
     * @description
     * useEffect to fetch idiom translation data from the server once auth is loaded and user is signed in.
     * Sets translation data, idiom validity, and verification flags based on the server response.
     */
    useEffect(() => {
        const fetchTranslation = async () => {
            try {
                if (isLoaded && isSignedIn) {
                    const token = await getToken();
                    console.log("Token: " + token);

                    const encodedIdiom = encodeURIComponent(idiom);
                    const response = await fetch(`https://what-an-idiom-local.vercel.app/translation/protected/${encodedIdiom}`, {
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`
                        }
                    });

                    console.log("Response Status: " + response.status);

                    if (!response.ok) {
                        throw new Error(`Network response was not ok: ${response.status}`);
                    }

                    const jsonData = await response.json();
                    console.log("Response JSON:", jsonData);

                    if (jsonData.isIdiom && !jsonData.isOffensive) {
                        setTranslations(jsonData.translations);
                        setIsValidIdiom(true);
                    } else {
                        setIsValidIdiom(false);
                    }

                    setIsVerifiedIdiom(jsonData.isIdiomVerified);
                }
            } catch (error: any) {
                console.log("Error fetching data:", error.message);
                console.log("Stack trace:", error.stack);
            } finally {
                setLoading(false);
            }
        };

        fetchTranslation();
    }, [isLoaded, isSignedIn]);

    if (loading) {
        return <ActivityIndicator testID='loading-indicator' size="large" color={COLORS.primary} />;
    }

    const handleBackPress = () => {
        navigation.goBack();
    };

    // Function to render the verified chip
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

    return (
        <>
            <Appbar.Header style={{ backgroundColor: COLORS.lighter }}>
                <Appbar.Action testID='back-button'
                    icon={({ size, color }) => (
                        <AntDesign name="arrowleft" size={24} color={COLORS.secondary} />
                    )}
                    onPress={handleBackPress}
                />
                <Appbar.Content title="" />

                {isValidIdiom && (
                    <>
                        <Appbar.Action
                            icon={({ size, color }) => (
                                <MaterialCommunityIcons
                                    name="restore"
                                    size={25}
                                    color={COLORS.secondary}
                                />
                            )}
                            onPress={() => console.log('History pressed')}
                        />
                        <Appbar.Action
                            icon={({ size, color }) => (
                                <AntDesign
                                    name="staro"
                                    size={24}
                                    color={COLORS.secondary}
                                    style={{ top: -1 }}
                                />
                            )}
                            onPress={() => console.log('Star pressed')}
                        />
                        <Appbar.Action
                            icon={({ size, color }) => (
                                <MaterialCommunityIcons
                                    name="bookmark-box-multiple-outline"
                                    size={24}
                                    color={COLORS.secondary}
                                />
                            )}
                            onPress={() => console.log('Save to collection pressed')}
                        />
                    </>
                )}
            </Appbar.Header>

            <ScrollView style={{ flex: 1, backgroundColor: COLORS.lighter }}>
                <View style={{ padding: 20, gap: 20 }}>
                    {!isValidIdiom ? (
                        <View>
                            <ErrorView idiom={idiom} />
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
                                    {idiom}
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
                                </Card.Content>
                            </Card>
                        </View>
                    )}
                </View>
            </ScrollView>
        </>
    );
}