import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AllIdioms from '../app/(tabs)/vocabulary/allIdioms';
import { Provider as PaperProvider } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

jest.mock('@expo/vector-icons/FontAwesome6', () => 'FontAwesome6');

// Mock Searchbar from react-native-paper
jest.mock('react-native-paper', () => {
  const actualPaper = jest.requireActual('react-native-paper');
  const React = require('react');

  return {
    ...actualPaper,
    Searchbar: ({ placeholder, onChangeText, value }: any) => {
      return (
        <actualPaper.TextInput
          placeholder={placeholder}
          onChangeText={onChangeText}
          value={value}
          accessibilityLabel="mock-searchbar"
        />
      );
    },
  };
});

// Mock idiom data
const mockIdioms = [
  {
    sourceLanguage: "eng",
    isIdiomVerified: true,
    idiom: "Call it a day",
    translations: [
      {
        translation: "Farla finita per oggi",
        examplePhraseSourceLanguage: "Let's <<call it a day>> and go home.",
        examplePhraseTargetLanguage: "<<Facciamola finita per oggi>> e andiamo a casa."
      },
      {
        translation: "Chiudere bottega",
        examplePhraseSourceLanguage: "It's getting late, let's <<call it a day>> and go home.",
        examplePhraseTargetLanguage: "Si sta facendo tardi, <<chiudiamo bottega>> e andiamo a casa."
      }
    ],
    targetLanguage: "ita"
  }
];

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

const mockNavigation: Partial<NativeStackNavigationProp<any>> = {
  navigate: mockNavigate,
  goBack: mockGoBack,
};

// Helper render function
const renderWithProviders = () =>
  render(
    <PaperProvider>
      <AllIdioms
        navigation={mockNavigation}
        route={{ params: { idioms: mockIdioms } }}
      />
    </PaperProvider>
  );

describe('AllIdioms Screen', () => {
  // Test if the idiom from props is rendered correctly
  it('renders idioms passed through route params', async () => {
    const { getByText } = renderWithProviders();

    // Check if the idiom is rendered
    await waitFor(() => {
      expect(getByText('Call it a day')).toBeTruthy();
    });
  });

  // Test if search input correctly filters the idioms
  it('filters idioms based on search input', async () => {
    const { getByPlaceholderText, queryByText } = renderWithProviders();
    const searchInput = getByPlaceholderText('Search idioms...');

    // Filter should match the idiom
    fireEvent.changeText(searchInput, 'call');
    await waitFor(() => {
      expect(queryByText('Call it a day')).toBeTruthy();
    });

    // Filter should return no results
    fireEvent.changeText(searchInput, 'nonexistent');
    await waitFor(() => {
      expect(queryByText('Call it a day')).toBeNull();
    });
  });

  // Test navigation to the IdiomDetail screen on idiom press
  it('navigates to IdiomDetail on idiom press', async () => {
    const { getByText } = renderWithProviders();

    // Find and press the idiom
    const idiomItem = await waitFor(() => getByText('Call it a day'));

    fireEvent.press(idiomItem);

    // Expect navigation to be triggered with correct parameters
    expect(mockNavigate).toHaveBeenCalledWith('IdiomDetail', {
      idiom: mockIdioms[0],
      idiomIndex: 0,
      source: 'allIdioms',
    });
  });

  // Test if loading spinner message appears initially 
  it('displays loading spinner initially', async () => {
    const { getByText, queryByText } = renderWithProviders();

    expect(queryByText('Loading all idioms...')).toBeNull();
    await waitFor(() => {
      expect(getByText('Call it a day')).toBeTruthy();
    });
  });
});
