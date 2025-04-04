import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useSSO, useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import Login from '../app/(auth)/login';

// Mock all the external dependencies
jest.mock('@clerk/clerk-expo');
jest.mock('expo-router');
jest.mock('expo-font');
jest.mock('expo-app-loading');
jest.mock('../assets/fonts/LeckerliOne-Regular.ttf', () => ({}));
jest.mock('../assets/images/auth-new.png', () => ({}));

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

  it('displays loading state when fonts are not loaded', () => {
    (useFonts as jest.Mock).mockReturnValue([false]);

    const { getByTestId } = render(<Login />);
    
    expect(getByTestId('app-loading')).toBeTruthy();
  });

  it('renders correctly when fonts are loaded', () => {
    const { getByText } = render(<Login />);
    
    // Check brand section
    expect(getByText('What An Idiom!')).toBeTruthy();
    
    // Check Google button
    expect(getByText('Continue with Google')).toBeTruthy();
    
    // Check terms text
    expect(getByText('By continuing, you agree to our Terms and Privacy Policy')).toBeTruthy();
    
  });

  it('handles Google sign-in successfully', async () => {
    mockStartSSOFlow.mockResolvedValue({
      createdSessionId: 'test-session-id',
      setActive: mockSetActive,
    });

    const { getByText } = render(<Login />);
    const googleButton = getByText('Continue with Google');
    
    fireEvent.press(googleButton);
    
    await waitFor(() => {
      expect(mockStartSSOFlow).toHaveBeenCalledWith({ strategy: 'oauth_google' });
      expect(mockSetActive).toHaveBeenCalledWith({ session: 'test-session-id' });
    });
  });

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

    const { getByText } = render(<Login />);
    const googleButton = getByText('Continue with Google');
    
    fireEvent.press(googleButton);
    
    await waitFor(() => {
      expect(mockGetToken).toHaveBeenCalled();
      expect(global.fetch).toHaveBeenCalledWith(
        'what-an-idiom-chsbrq8d2-labprogettazione2025s-projects.vercel.app/user/createUser',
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

    const { getByText, rerender } = render(<Login />);
    const googleButton = getByText('Continue with Google');
    
    // First press
    fireEvent.press(googleButton);
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // Rerender with callMade set to true
    rerender(<Login />);
    
    // Second press - should not trigger another API call
    fireEvent.press(googleButton);
    
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1); // Still only called once
    });
  });

  it('does not proceed with Google sign-in if SSO flow fails', async () => {
    // Mock console.log to track calls
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  
    mockStartSSOFlow.mockRejectedValue(new Error('SSO flow failed'));
  
    const { getByText } = render(<Login />);
    const googleButton = getByText('Continue with Google');
    
    fireEvent.press(googleButton);
    
    await waitFor(() => {
      expect(mockStartSSOFlow).toHaveBeenCalledWith({ strategy: 'oauth_google' });
      expect(mockSetActive).not.toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('OAuth error:', expect.any(Error));
    });
  
    // Clean up the mock
    consoleSpy.mockRestore();
  });
});