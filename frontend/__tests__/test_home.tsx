import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import Home from '../app/(tabs)/home/home'; 

if (typeof global.setImmediate === 'undefined') {
  // Create the base function
  const immediateFunc = (callback: (...args: any[]) => void, ...args: any[]) => {
    return setTimeout(callback, 0, ...args);
  };
  
  // Add the __promisify__ property
  (immediateFunc as any).__promisify__ = () => Promise.resolve();
  
  // Assign to global with proper type casting
  global.setImmediate = immediateFunc as unknown as typeof global.setImmediate;
}

jest.mock('@expo/vector-icons/FontAwesome6', () => 'FontAwesome6');
jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => 'MaterialCommunityIcons');
jest.mock('@expo/vector-icons/AntDesign', () => 'AntDesign');

// Create a mock for the navigate function
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

describe('Home Component', () => {
  beforeEach(() => {
    // Clear the navigation mock between tests
    mockNavigate.mockClear();
  });

  test('renders initial state correctly', () => {
    const { getByText } = render(<Home />);
    // When not editing, the placeholder text should be visible
    expect(getByText('Insert idiomatic expression...')).toBeTruthy();
  });

  test('tapping the placeholder toggles editing mode and shows TextInput', () => {
    const { getByText, getByTestId } = render(<Home />);
    // Tap the placeholder to switch into editing mode
    fireEvent.press(getByText('Insert idiomatic expression...'));
    // TextInput should now be rendered.
    expect(getByTestId('idiom-input')).toBeTruthy();
  });

  test('submitting input with less than 3 characters shows snackbar', async () => {
    const { getByText, getByTestId, queryByText } = render(<Home />);
    fireEvent.press(getByText('Insert idiomatic expression...'));
    const textInput = getByTestId('idiom-input');

    // Enter a short string (less than 3 characters)
    fireEvent.changeText(textInput, 'hi');
    fireEvent.press(getByText('Search'));

    // Wait for the snackbar to appear
    await waitFor(() => {
      expect(queryByText('Please enter at least 3 characters.')).toBeTruthy();
    });
  });

  test('submitting valid input navigates to IdiomDetail', async () => {
    const { getByText, getByTestId } = render(<Home />);
    fireEvent.press(getByText('Insert idiomatic expression...'));
    const textInput = getByTestId('idiom-input');

    // Enter a valid string (at least 3 characters)
    fireEvent.changeText(textInput, 'Hello World');
    fireEvent.press(getByText('Search'));

    // Verify that navigation was called with the correct parameters
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('IdiomDetail', { idiom: 'Hello World' });
    });
  });

  test('back button clears input and toggles out of editing mode', () => {
    const { getByText, getByTestId, queryByTestId } = render(<Home />);
    
    // Start editing mode by pressing the placeholder
    fireEvent.press(getByText('Insert idiomatic expression...'));
    const textInput = getByTestId('idiom-input');
    fireEvent.changeText(textInput, 'Hello');

    // Press the back button (using testID on the back icon)
    fireEvent.press(getByTestId('back-button'));

    // The TextInput should no longer be rendered (editing mode exited)
    expect(queryByTestId('idiom-input')).toBeNull();
  });
});
