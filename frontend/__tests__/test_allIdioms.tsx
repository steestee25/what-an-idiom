import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AllIdioms from '../app/(tabs)/vocabulary/allIdioms';
import { Provider as PaperProvider } from 'react-native-paper';

// Mock FontAwesome6
jest.mock('@expo/vector-icons/FontAwesome6', () => 'FontAwesome6');

// Mock Searchbar from react-native-paper
jest.mock('react-native-paper', () => {
  const actualPaper = jest.requireActual('react-native-paper');
  const React = require('react');
  return {
    ...actualPaper,
    Searchbar: ({ placeholder, onChangeText, value }: any) => (
      <actualPaper.TextInput
        placeholder={placeholder}
        onChangeText={onChangeText}
        value={value}
        accessibilityLabel="mock-searchbar"
      />
    ),
  };
});

// Mock idioms data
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
  }, {
    sourceLanguage: "eng",
    isIdiomVerified: true,
    idiom: "Bailout money",
    translations: [
      {
        translation: "Fondi di salvataggio",
        examplePhraseSourceLanguage: "The company received <<bailout money>> from the government.",
        examplePhraseTargetLanguage: "La compagnia ha ricevuto <<fondi di salvataggio>> dal governo."
      },
      {
        translation: "Aiuti di Stato",
        examplePhraseSourceLanguage: "The airline needed <<bailout money>> to avoid bankruptcy.",
        examplePhraseTargetLanguage: "La compagnia aerea aveva bisogno di <<aiuti di Stato>> per evitare il fallimento."
      }
    ],
    targetLanguage: "ita"
  },
];

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

const mockNavigation = {
  navigate: mockNavigate,
  goBack: mockGoBack,
};


// Helper render function
const renderWithProviders = () =>
  render(
    <PaperProvider>
      <AllIdioms
        route={{ params: { idioms: mockIdioms } }}
        navigation={mockNavigation}
      />
    </PaperProvider>
  );

describe('AllIdioms Screen', () => {
  // Test if the idiom from props is rendered correctly
  it('renders idioms passed through route params', async () => {
    const { getByText } = renderWithProviders();

    // Check if idioms are rendered
    await waitFor(() => {
      expect(getByText('Call it a day')).toBeTruthy();
      expect(getByText('Bailout money')).toBeTruthy();
    });
  });

  // Test if search input correctly filters the idioms
  it('filters idioms based on search input', async () => {
    const { getByPlaceholderText, queryByText } = renderWithProviders();
    const searchInput = getByPlaceholderText('Search your idioms...');

    
    fireEvent.changeText(searchInput, 'call');

    await waitFor(() => {
      expect(queryByText('Call it a day')).toBeTruthy();
      expect(queryByText('Bailout money')).toBeNull();
    });
  });

  // Test if the search input shows an empty state when no idioms match
  it('shows empty state when no idioms match', async () => {
    const { getByPlaceholderText, getByText } = renderWithProviders();
    const searchInput = getByPlaceholderText('Search your idioms...');

    fireEvent.changeText(searchInput, 'xyz');

    await waitFor(() => {
      expect(getByText('No idioms match your search!')).toBeTruthy();
    });
  });

  // Test if the idiom detail screen is navigated to on idiom press
  it('navigates to IdiomDetail on idiom press', async () => {
    const { getByText } = renderWithProviders();
    const idiomItem = await waitFor(() => getByText('Call it a day'));

    fireEvent.press(idiomItem);

    expect(mockNavigate).toHaveBeenCalledWith('IdiomDetail', {
      idiom: mockIdioms[0],
      idiomIndex: 0,
      source: 'allIdioms',
    });
  });
});
