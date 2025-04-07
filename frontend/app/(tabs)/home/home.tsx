/**
 * @module Home
 * @description This module renders the home screen where users can input idiomatic expressions.
 * The screen adapts between an editable input mode and a static view mode, allows users to navigate
 * to idiom details, and provides access to language translation suggestions and profile interaction.
 * 
 * It includes logic to manage keyboard input, input validation, and UI transitions.
 */
import React, { useState, useMemo } from 'react';
import { View, TextInput, TouchableOpacity, Keyboard } from 'react-native';
import { Appbar, Provider as PaperProvider, Text, Button, Snackbar } from 'react-native-paper';
import { COLORS } from "@/constants/theme";
import { styles } from '../../../styles/home.styles';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AntDesign from '@expo/vector-icons/AntDesign';

import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Define your navigation parameter types
type RootStackParamList = {
  Home: undefined;
  IdiomDetail: { idiom: string };
  // Add other screens as needed
};

// Create a typed navigation hook
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

/**
 * @function Home
 * Home component that renders the idiom search screen.
 * 
 * @description 
 * This component enables users to:
 * - Tap to input idiomatic expressions.
 * - Submit expressions for further exploration.
 * - Toggle between editing and display mode.
 * - View and switch languages.
 * - See a Snackbar alert if input is too short.
 * 
 * It manages local state for editing, writing, and error feedback.
 *
 * @returns {JSX.Element} A React element representing the home screen UI.
 */
export default function Home() {
    const [isEditing, setIsEditing] = useState(false);
    const [isWriting, setIsWriting] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const navigation =  useNavigation<NavigationProp>();

    const handleTextPress = () => {
        setIsEditing(true);
    };

    const handleBackPress = () => {
        setIsEditing(false);
        setIsWriting(false);
        setInputValue("");
        Keyboard.dismiss();
    };

    const handleInputChange = (text: string) => {
        setInputValue(text);
        setIsWriting(text.length > 0);
    };

    const handleSubmit = () => {
        if (inputValue.trim().length > 2) {
            navigation.navigate('IdiomDetail', { idiom: inputValue });

            setInputValue("");
            setIsEditing(false);
            setIsWriting(false);
            Keyboard.dismiss();
        } else {
            setSnackbarVisible(true);
        }

    };


    const backIcon = useMemo(() => (
        <Appbar.Action  testID="back-button" icon={({ size, color }) => (
            <AntDesign name="arrowleft" size={24} color={COLORS.secondary} />
        )} onPress={handleBackPress} />
    ), []);

    const history = useMemo(() => (
        <Appbar.Action icon={({ size, color }) => (
            <MaterialCommunityIcons name="restore" size={25} color={COLORS.secondary} />
        )} onPress={() => console.log('History pressed')} />
    ), []);

    return (
        <PaperProvider>
            {/* AppBar header component */}
            <Appbar.Header style={{ backgroundColor: COLORS.lighter }}>
                {isEditing ? (
                    backIcon
                ) : (
                    <Appbar.Action icon={({ size, color }) => (
                        <FontAwesome6 name="lightbulb" size={28} color={COLORS.lightBulb} style={{ top: -5 }} />
                    )} onPress={() => console.log('Light bulb pressed')} />
                )}

                {!isEditing ? (
                    <Appbar.Content
                        title="What An Idiom!"
                        titleStyle={styles.appName}
                    />
                ) : (
                    <Appbar.Content title="" titleStyle={{}} />
                )}

                {isEditing ? (
                    history
                ) : (
                    <TouchableOpacity onPress={() => console.log('Profile pressed')} style={{ marginRight: 10 }}>
                        <View style={styles.profile}>
                            <Text style={styles.profileText}>SM</Text>
                        </View>
                    </TouchableOpacity>
                )}
            </Appbar.Header>

            {/* Main content section */}
            <View style={[styles.container, { flex: 0.6 }]}>
                <View style={{ flex: 0.99 }}>
                    {isEditing ? (
                        <View style={styles.idiomTextInputView}>
                            <View>
                                <TextInput testID='idiom-input'
                                    autoFocus
                                    value={inputValue}
                                    onChangeText={handleInputChange}
                                    style={styles.idiomTextInput}
                                    placeholder="Insert idiomatic expression..."
                                    multiline={true}
                                    numberOfLines={3}
                                />
                            </View>

                            <View style={styles.searchButton}>
                                <Button mode="contained" buttonColor={COLORS.primary}
                                    labelStyle={{ fontFamily: 'ABeeZee-Medium'}} onPress={handleSubmit}>
                                    Search
                                </Button>
                            </View>
                        </View>

                    ) : (
                        <TouchableOpacity onPress={handleTextPress}>
                            <Text variant="headlineLarge" style={styles.homeText}>
                                Insert idiomatic expression...
                            </Text>
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.notSubmittedBar} />
            </View>

            {/*Displaying languages buttons */}
            {!isEditing && !isWriting && (
                <View style={styles.languageContainer}>
                    <View style={styles.langaugeButton}>
                        <Text variant='bodyLarge' style={styles.langaugeButtonText}>
                            English
                        </Text>
                    </View>

                    <FontAwesome6 name="arrow-right" size={24} color={COLORS.secondary} style={{ marginHorizontal: 35 }} />
                    <View style={styles.langaugeButton}>
                        <Text variant='bodyLarge' style={styles.langaugeButtonText}>Italian</Text>
                    </View>
                </View>
            )}

            {/* Snackbar to show warning for short input */}
            <Snackbar
                visible={snackbarVisible}
                onDismiss={() => setSnackbarVisible(false)}
                duration={3000}
                action={{
                    label: 'Close',
                    onPress: () => setSnackbarVisible(false),
                    textColor: COLORS.lighter
                }}
                style={{ backgroundColor: COLORS.secondary }}
            >
                Please enter at least 3 characters.
            </Snackbar>
        </PaperProvider>
    );
}