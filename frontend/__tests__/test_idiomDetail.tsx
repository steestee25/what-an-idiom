import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import IdiomDetail from '../app/(tabs)/home/idiomDetail';
import { useAuth } from '@clerk/clerk-expo';
import { useNavigation, useRoute } from '@react-navigation/native';

// Mock external dependencies
jest.mock('@clerk/clerk-expo');
jest.mock('@react-navigation/native');

describe('IdiomDetail Component', () => {
  const mockGoBack = jest.fn();
  const mockGetToken = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock useNavigation hook to return a goBack function
    (useNavigation as jest.Mock).mockReturnValue({
      goBack: mockGoBack,
    });

    // Mock useRoute hook to pass an idiom parameter
    (useRoute as jest.Mock).mockReturnValue({
      params: { idiom: 'test idiom' },
    });

    // Mock useAuth hook to simulate a signed in user with token retrieval
    (useAuth as jest.Mock).mockReturnValue({
      isLoaded: true,
      isSignedIn: true,
      getToken: mockGetToken,
    });
  });

  it('displays ActivityIndicator while loading', () => {
    // Simulate a fetch that never resolves to keep the component in the loading state.
    mockGetToken.mockReturnValue(Promise.resolve('test-token'));
    global.fetch = jest.fn(() => new Promise(() => {})) as jest.Mock;

    const { getByTestId } = render(<IdiomDetail />);
    // We assume the ActivityIndicator has a testID="activity-indicator" in the component.
    expect(getByTestId('activity-indicator')).toBeTruthy();
  });

  it('renders error view when idiom is invalid', async () => {
    mockGetToken.mockReturnValue(Promise.resolve('test-token'));
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            isIdiom: false,
            translations: [],
            isOffensive: false,
            isIdiomVerified: false,
          }),
      })
    ) as jest.Mock;

    const { getByText } = render(<IdiomDetail />);
    await waitFor(() => {
      // Assuming that ErrorView displays some text like "Error" or the idiom text when invalid.
      expect(getByText(/Error/i)).toBeTruthy();
    });
  });

  it('renders translations and verified chip when idiom is valid', async () => {
    mockGetToken.mockReturnValue(Promise.resolve('test-token'));
    const translationsMock = [
      {
        examplePhraseSourceLanguage: 'Source phrase with <<highlight>> word',
        examplePhraseTargetLanguage: 'Target phrase with <<highlight>> word',
        translation: 'Translation text',
      },
    ];
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            isIdiom: true,
            translations: translationsMock,
            isOffensive: false,
            isIdiomVerified: true,
          }),
      })
    ) as jest.Mock;

    const { getByText } = render(<IdiomDetail />);
    await waitFor(() => {
      // Check that the idiom itself is rendered
      expect(getByText('test idiom')).toBeTruthy();
      // Verify the "Verified" chip is present
      expect(getByText('Verified')).toBeTruthy();
      // Check that the translation text is rendered
      expect(getByText('Translation text')).toBeTruthy();
      // Check that highlighted text appears (from the << >> delimiters)
      expect(getByText('highlight')).toBeTruthy();
    });
  });

  it('calls navigation.goBack when back button is pressed', async () => {
    mockGetToken.mockReturnValue(Promise.resolve('test-token'));
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            isIdiom: true,
            translations: [],
            isOffensive: false,
            isIdiomVerified: true,
          }),
      })
    ) as jest.Mock;

    const { getByTestId } = render(<IdiomDetail />);
    // We assume that the back button Appbar.Action has a testID="back-button"
    const backButton = getByTestId('back-button');
    fireEvent.press(backButton);
    expect(mockGoBack).toHaveBeenCalled();
  });
});
