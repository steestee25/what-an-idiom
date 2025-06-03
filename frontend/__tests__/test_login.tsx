import React from 'react';
import { act, render, fireEvent, waitFor } from '@testing-library/react-native';
import { useSSO, useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import Login from '../app/(auth)/login';
import { Provider as PaperProvider } from 'react-native-paper';

const renderWithProviders = (ui: React.ReactElement) => {
  return render(<PaperProvider>{ui}</PaperProvider>);
};

// Mock all the external dependencies
jest.mock('@clerk/clerk-expo');
jest.mock('expo-router');
jest.mock('expo-font');
jest.mock('expo-app-loading');
jest.mock('../assets/fonts/LeckerliOne-Regular.ttf', () => ({}));
jest.mock('../assets/images/auth/auth-new.png', () => ({}));

describe('Login Component', () => {
  const mockStartSSOFlow = jest.fn();
  const mockSetActive = jest.fn();
  const mockGetToken = jest.fn();
  const mockPush = jest.fn();

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    // Mock useSSO hook
    (useSSO as jest.Mock).mockReturnValue({
      startSSOFlow: mockStartSSOFlow,
    });

    // Mock useAuth hook
    (useAuth as jest.Mock).mockReturnValue({
      isLoaded: true,
      isSignedIn: false,
      getToken: mockGetToken,
    });

    // Mock useRouter hook
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });

    // Mock useFonts hook to return fonts loaded by default
    (useFonts as jest.Mock).mockReturnValue([true]);
  });

  // Test that the login screen renders with correct UI elements
  it('renders correctly when fonts are loaded', () => {
    const { getByText } = renderWithProviders(<Login />);

    // Check brand section
    expect(getByText('What An Idiom!')).toBeTruthy();

    // Check Google button
    expect(getByText('Continue with Google')).toBeTruthy();

    // Check terms text
    expect(getByText('By continuing, you agree to our Terms and Privacy Policy')).toBeTruthy();

  });

  // Test that Google sign-in initiates and session is activated on success
  it('handles Google sign-in successfully', async () => {
    mockStartSSOFlow.mockResolvedValue({
      createdSessionId: 'test-session-id',
      setActive: mockSetActive,
    });

    const { getByText } = renderWithProviders(<Login />);
    const googleButton = getByText('Continue with Google');

    await act(async () => {
      fireEvent.press(googleButton);
    });

    await waitFor(() => {
      expect(mockStartSSOFlow).toHaveBeenCalledWith({ strategy: 'oauth_google' });
      expect(mockSetActive).toHaveBeenCalledWith({ session: 'test-session-id' });
    });
  });

  // Test if the user creation API is called after login when signed in
  it('creates user when signed in and Login button pressed', async () => {
    // Mock the auth state to simulate signed in user
    (useAuth as jest.Mock).mockReturnValue({
      isLoaded: true,
      isSignedIn: true,
      getToken: mockGetToken.mockResolvedValue('test-token'),
    });

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      })
    ) as jest.Mock;

    const { getByText } = renderWithProviders(<Login />);
    const googleButton = getByText('Continue with Google');

    await act(async () => {
      fireEvent.press(googleButton);
    });

    await waitFor(() => {
      expect(mockGetToken).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringMatching(/\/user\/createUser$/),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer test-token',
          },
        }
      );
    });
  });

  // Test that user creation only happens once even with multiple presses
  it('does not create user multiple times', async () => {
    // Mock the auth state to simulate signed in user
    (useAuth as jest.Mock).mockReturnValue({
      isLoaded: true,
      isSignedIn: true,
      getToken: mockGetToken.mockResolvedValue('test-token'),
    });

    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      })
    ) as jest.Mock;

    const { getByText, rerender } = renderWithProviders(<Login />);
    const googleButton = getByText('Continue with Google');

    // First press
    await act(async () => {
      fireEvent.press(googleButton);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // Rerender with callMade set to true
    renderWithProviders(<Login />);

    // Second press - should not trigger another API call
    await act(async () => {
      fireEvent.press(googleButton);
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1); // Still only called once
    });
  });

  // Test that error message is shown if Google sign-in fails
  it('shows snackbar when Google sign-in fails', async () => {
    mockStartSSOFlow.mockRejectedValue(new Error('OAuth error'));

    const { getByText, queryByText } = renderWithProviders(<Login />);
    const googleButton = getByText('Continue with Google');

    await act(async () => {
      fireEvent.press(googleButton);
    });

    await waitFor(() => {
      expect(queryByText('Error during user creation.')).toBeTruthy();
    });
  });

});