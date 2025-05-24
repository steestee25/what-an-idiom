import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Vocabulary from '../app/(tabs)/vocabulary/vocabulary';
import { Provider as PaperProvider } from 'react-native-paper';
import { getVocabulary } from '../api/home/vocabulary';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

jest.mock('../api/home/vocabulary', () => ({
  getVocabulary: jest.fn(),
}));

jest.mock('@clerk/clerk-expo', () => ({
  useAuth: () => ({
    getToken: jest.fn().mockResolvedValue('fake-token'),
  }),
}));

jest.mock('@expo/vector-icons/FontAwesome6', () => 'FontAwesome6');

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
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows loading state', async () => {
    (getVocabulary as jest.Mock).mockReturnValue(new Promise(() => {})); // Never resolves
    const { getByText } = renderWithProviders();
    expect(getByText('Loading vocabulary...')).toBeTruthy();
  });

  test('renders idioms when data is returned', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue(mockIdioms);
    const { getByText } = renderWithProviders();

    await waitFor(() => expect(getByText('Call it a day')).toBeTruthy());
  });

  test('renders empty state when no idioms', async () => {
    (getVocabulary as jest.Mock).mockResolvedValue([]);
    const { getByText } = renderWithProviders();

    await waitFor(() =>
      expect(getByText("Oops... you haven't added any favorite idioms yet!")).toBeTruthy()
    );
  });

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
});
