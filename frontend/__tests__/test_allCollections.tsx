import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AllCollections from '../app/(tabs)/vocabulary/allCollections';
import { Provider as PaperProvider, TextInput } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

// Mock FontAwesome6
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

// Mock data
const mockCollections = [
    {
        name: 'Animals',
        isPublic: true,
        isPersonal: true,
        isCollectionVerified: false,
    },
    {
        name: 'Technology',
        isPublic: false,
        isPersonal: false,
        isCollectionVerified: true,
    },
    {
        name: 'Food',
        isPublic: true,
        isPersonal: false,
        isCollectionVerified: false,
    },
];

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

const mockNavigation: Partial<NativeStackNavigationProp<any>> = {
    navigate: mockNavigate,
    goBack: mockGoBack,
};

jest.mock('@react-navigation/native', () => {
    const actualNav = jest.requireActual('@react-navigation/native');
    return {
        ...actualNav,
        useNavigation: () => mockNavigation,
        useRoute: () => ({
            params: {
                collections: mockCollections,
                totalCollections: mockCollections.length,
            },
        }),
    };
});

// Render helper
const renderWithProviders = () =>
    render(
        <PaperProvider>
            <AllCollections />
        </PaperProvider>
    );

describe('AllCollections Screen', () => {
    // Test that collections passed through route params are rendered
    it('renders collections passed through route params', async () => {
        const { getByText } = renderWithProviders();

        await waitFor(() => {
            expect(getByText('Animals')).toBeTruthy();
        });
    });

    // Test that all collections are rendered correctly after loading
    it('renders all collections correctly after loading', async () => {
        const { getByText, queryByText } = renderWithProviders();

        await waitFor(() => {
            expect(queryByText('Loading all collections...')).toBeNull();
        });

        expect(getByText('Animals')).toBeTruthy();
        expect(getByText('Technology')).toBeTruthy();
        expect(getByText('Food')).toBeTruthy();
    });

    // Test that collections are filtered based on search query
    it('filters collections based on search query', async () => {
        const { getByPlaceholderText, queryByText } = renderWithProviders();
        const searchInput = getByPlaceholderText('Search collections...');

        fireEvent.changeText(searchInput, 'Tech');

        await waitFor(() => {
            expect(queryByText('Technology')).toBeTruthy();
            expect(queryByText('Animals')).toBeNull();
            expect(queryByText('Food')).toBeNull();
        });
    });

    // Test that empty state message is shown when no collections match search
    it('shows empty state illustration when no collections match', async () => {
        const { getByPlaceholderText, getByText } = renderWithProviders();
        const searchInput = getByPlaceholderText('Search collections...');

        fireEvent.changeText(searchInput, 'Nonexistent');

        await waitFor(() => {
            expect(getByText('No collections match your search!')).toBeTruthy();
        });
    });

    // Test that correct filtered count of collections is displayed
    it('shows correct count of filtered collections', async () => {
        const { getByText, getByPlaceholderText } = renderWithProviders();

        await waitFor(() => {
            expect(getByText('Showing 3 of 3 collections')).toBeTruthy();
        });

        fireEvent.changeText(getByPlaceholderText('Search collections...'), 'Food');

        await waitFor(() => {
            expect(getByText('Showing 1 of 3 collections')).toBeTruthy();
        });
    });

});
