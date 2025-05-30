import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Vocabulary from '../app/(tabs)/vocabulary/vocabulary';
import { Provider as PaperProvider } from 'react-native-paper';
import { getVocabulary } from '../api/vocabulary/vocabulary';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { createCollection, getCollections } from '../api/vocabulary/collection';

jest.mock('../api/vocabulary/vocabulary', () => ({
  getVocabulary: jest.fn(),
}));

jest.mock('../api/vocabulary/collection', () => ({
  createCollection: jest.fn(),
  getCollections: jest.fn(),
}));

jest.mock('@clerk/clerk-expo', () => ({
  useAuth: () => ({
    getToken: jest.fn().mockResolvedValue('fake-token'),
  }),
}));

jest.mock('@expo/vector-icons/FontAwesome6', () => 'FontAwesome6');

jest.mock('react-native-paper', () => {
  const React = require('react');
  const RN = jest.requireActual('react-native-paper');
  const { Text } = require('react-native');

  return {
    ...RN,
    FAB: (props: any) => <Text {...props}>MockFAB</Text>,
  };
});

jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useIsFocused: jest.fn().mockReturnValue(true),
  };
});

// Full mocked idiom response
const mockIdioms = [
  {
    sourceLanguage: "eng",
    isIdiomVerified: true,
    idiom: "Call it a day",
    translations: [
      {
        translation: "Farla finita per oggi",
        examplePhraseSourceLanguage: "Let's <<call it a day>> and go home.",
        examplePhraseTargetLanguage: "<<Facciamola finita per oggi>> e andiamo a casa.",
      }
    ],
    targetLanguage: "ita",
  },
];

// Mock collections response
const mockCollections = [
  {
    name: "Mock Collection",
    isPublic: true,
    isPersonal: true,
    isCollectionVerified: false,
  },
];

// Mock full navigation object
const mockNavigate = jest.fn();

const mockNavigation: Partial<NativeStackNavigationProp<any>> = {
  navigate: mockNavigate,
};

const renderWithProviders = () =>
  render(
    <PaperProvider>
      <Vocabulary navigation={mockNavigation as NativeStackNavigationProp<any>} />
    </PaperProvider>
  );

describe('Vocabulary Screen', () => {
  beforeAll(() => {
    jest.spyOn(console, 'log').mockImplementation(() => { });
    jest.spyOn(console, 'error').mockImplementation(() => { });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test that a loading state is shown when the component mounts
  test('shows loading state', async () => {
    (getVocabulary as jest.Mock).mockReturnValue(new Promise(() => { }));
    (getCollections as jest.Mock).mockResolvedValue(mockCollections);
    const { getByText } = renderWithProviders();
    expect(getByText('Loading vocabulary...')).toBeTruthy();
  });

  // Test that the component renders idioms and collections when data is returned
  test('renders idioms and collections when data is returned', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    (getCollections as jest.Mock).mockResolvedValue(mockCollections);
    const { getByText } = renderWithProviders();

    await waitFor(() => {
      expect(getByText('Call it a day')).toBeTruthy();
      expect(getByText('Mock Collection')).toBeTruthy();
    });
  });

  // Test that the component renders an empty state when no idioms and collections are returned
  test('renders empty state when no idioms or collections', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue([]);
    (getCollections as jest.Mock).mockResolvedValue([]);
    const { getByText } = renderWithProviders();

    await waitFor(() =>
      expect(getByText("Oops... you haven't added any favorite idioms or collections yet!")).toBeTruthy()
    );
  });

  // Test that snackbar is shown when collections fetch fails
  test('shows error snackbar on collection fetch failure', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    (getCollections as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

    const { getByText } = renderWithProviders();

    await waitFor(() =>
      expect(getByText('Failed to load collections')).toBeTruthy()
    );
  });

  // Test that navigation to IdiomDetail works when an idiom is pressed
  test('navigates to IdiomDetail when idiom is pressed', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    const { getByText } = renderWithProviders();

    await waitFor(() => getByText('Call it a day'));
    fireEvent.press(getByText('Call it a day'));

    expect(mockNavigate).toHaveBeenCalledWith('IdiomDetail', {
      idiom: mockIdioms[0],
      idiomIndex: 0,
      source: 'vocabulary',
    });
  });

  // Test that the "Load all" button navigates to AllIdioms
  test('navigates to AllIdioms when Load all is pressed', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    const { getByText } = renderWithProviders();

    await waitFor(() => getByText('Load all'));
    fireEvent.press(getByText('Load all'));

    expect(mockNavigate).toHaveBeenCalledWith('AllIdioms', {
      source: 'vocabulary',
      totalIdioms: 1,
      idioms: mockIdioms,
    });
  });

  // Test that "Load all" for collections navigates to AllCollections screen
  test('navigates to AllCollections when Load all is pressed', async () => {
    //(getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    (getCollections as jest.Mock).mockResolvedValue(mockCollections);
    const { getAllByText } = renderWithProviders();

    await waitFor(() => getAllByText('Load all'));
    const buttons = getAllByText('Load all');
    fireEvent.press(buttons[1]); // Assumes second one is for collections

    expect(mockNavigate).toHaveBeenCalledWith('AllCollections', {
      source: 'vocabulary',
      totalCollections: mockCollections.length,
      collections: mockCollections,
    });
  });

  // Test that collection chips are shown for personal and verified flags
  test('renders collection chips for personal and verified flags', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue([]);
    (getCollections as jest.Mock).mockResolvedValue([
      { name: 'Col A', isPublic: true, isPersonal: true, isCollectionVerified: true },
    ]);

    const { getByText } = renderWithProviders();
    await waitFor(() => {
      expect(getByText('Personal')).toBeTruthy();
      expect(getByText('Verified')).toBeTruthy();
    });
  });

  // Test that the FAB opens a modal
  test('FAB opens modal', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    const { getByText } = renderWithProviders();

    await waitFor(() => getByText('MockFAB'));
    fireEvent.press(getByText('MockFAB'));

  });

  // Test that collection is created successfully from modal
  test('shows modal and creates a collection', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    (createCollection as jest.Mock).mockResolvedValue({ message: 'OK' });

    const { getByText, getByPlaceholderText, queryByText } = renderWithProviders();

    // Wait for FAB to render and open modal
    await waitFor(() => getByText('MockFAB'));
    fireEvent.press(getByText('MockFAB'));

    // Type collection name
    const input = getByPlaceholderText('Enter collection name');
    fireEvent.changeText(input, 'Test Collection');

    // Submit the form
    fireEvent.press(getByText('Confirm'));

    await waitFor(() => expect(createCollection).toHaveBeenCalledWith(
      'fake-token',
      'Test Collection',
      true,
      'eng',
      'ita'
    ));

    // Verify success snackbar
    await waitFor(() =>
      expect(getByText('Collection created successfully!')).toBeTruthy()
    );
  });

  // Test that error snackbar is shown if name is empty
  test('shows error snackbar if collection name is empty', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);

    const { getByText } = renderWithProviders();

    // Open modal
    await waitFor(() => getByText('MockFAB'));
    fireEvent.press(getByText('MockFAB'));

    // Submit without entering a name
    fireEvent.press(getByText('Confirm'));

    // Verify error snackbar
    await waitFor(() =>
      expect(getByText('Please enter a collection name!')).toBeTruthy()
    );

    // createCollection should not be called
    expect(createCollection).not.toHaveBeenCalled();
  });

  // Test that snackbar is shown when collection creation API fails
  test('shows error snackbar on API failure', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    (createCollection as jest.Mock).mockRejectedValue(new Error('API Error'));

    const { getByText, getByPlaceholderText } = renderWithProviders();

    // Open modal
    await waitFor(() => getByText('MockFAB'));
    fireEvent.press(getByText('MockFAB'));

    // Enter name
    fireEvent.changeText(getByPlaceholderText('Enter collection name'), 'Failing Collection');

    // Submit
    fireEvent.press(getByText('Confirm'));

    // Wait for error snackbar
    await waitFor(() =>
      expect(getByText('Something went wrong while creating the collection.')).toBeTruthy()
    );
  });

});
