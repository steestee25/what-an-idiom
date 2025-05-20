import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import IdiomDetail from '../app/(tabs)/home/idiomDetail';
import { useAuth } from '@clerk/clerk-expo';
import { useNavigation, useRoute } from '@react-navigation/native';
import { fetchTranslation, fetchMoreContexts } from '../api/home/translation';
import { addIdiomVocabulary } from '../api/home/vocabulary';
import { Provider as PaperProvider } from 'react-native-paper';
import { COLORS } from '@/constants/theme';

const renderWithProviders = (ui: React.ReactElement) => {
    return render(<PaperProvider>{ui}</PaperProvider>);
};

// Mock all the external dependencies
jest.mock('@clerk/clerk-expo');
jest.mock('@react-navigation/native');
jest.mock('../api/home/translation');
jest.mock('../api/home/vocabulary');
jest.mock('expo-font', () => ({
    ...jest.requireActual('expo-font'),
    isLoaded: jest.fn().mockReturnValue(true),
    loadAsync: jest.fn().mockResolvedValue(undefined),
}));

const mockedUseAuth = useAuth as jest.Mock;
const mockedUseRoute = useRoute as jest.Mock;
const mockedUseNavigation = useNavigation as jest.Mock;
const mockedFetchTranslation = fetchTranslation as jest.Mock;
const mockedFetchMoreContexts = fetchMoreContexts as jest.Mock;
const mockedAddIdiomVocabulary = addIdiomVocabulary as jest.Mock;

describe('IdiomDetail', () => {
    beforeEach(() => {
        // Simulate that the selected idiom is 'bailout money'
        mockedUseRoute.mockReturnValue({
            params: { idiom: 'bailout money' }
        });

        mockedUseNavigation.mockReturnValue({
            goBack: jest.fn()
        });

        // Simulate a signed-in and loaded user
        mockedUseAuth.mockReturnValue({
            isLoaded: true,
            isSignedIn: true,
            getToken: jest.fn().mockResolvedValue('mock-token')
        });
    });

    it('renders loading indicator initially', () => {
        const { getByTestId } = renderWithProviders(<IdiomDetail />);
        // Expect an element with testID 'loading-indicator' to exist in the DOM at the start
        expect(getByTestId('loading-indicator')).toBeTruthy();
    });

    it('displays translations and context when idiom is valid', async () => {
        // Mocking fetchTranslation to simulate a successful API response indicating that it is a valid idiom
        mockedFetchTranslation.mockResolvedValue({
            isIdiom: true,
            isOffensive: false,
            isIdiomVerified: true,
            translations: [
                {
                    translation: 'fondi di salvataggio',
                    examplePhraseSourceLanguage: 'The company needed <<bailout money>>.',
                    examplePhraseTargetLanguage: 'La compagnia necessitava <<fondi di salvataggio>>.'
                }
            ]
        });

        const { queryByText, getByText } = renderWithProviders(<IdiomDetail />);

        // Wait until the asynchronous operation (API call) finishes
        await waitFor(() => {
            // Verify that the "Verified" label is present
            expect(getByText('Verified')).toBeTruthy();
            // Verify that the translation is correctly rendered 
            expect(getByText('• fondi di salvataggio')).toBeTruthy();
            // Ensure that there is no error view element rendered
            expect(queryByText(/is either not recognized or is offensive/)).toBeNull();
        });
    });

    it('displays additional context phrases when the button is pressed', async () => {
        mockedFetchTranslation.mockResolvedValue({
            isIdiom: true,
            isOffensive: false,
            isIdiomVerified: true,
            translations: []
        });

        mockedFetchMoreContexts.mockResolvedValue([
            {
                translation: 'Basta per oggi',
                examplePhraseSourceLanguage: "It's getting late, let's call it a day.",
                examplePhraseTargetLanguage: 'Si sta facendo tardi, basta per oggi.'
            },
            {
                translation: 'Basta così',
                examplePhraseSourceLanguage: "I'm tired, let's call it a day.",
                examplePhraseTargetLanguage: 'Sono stanco, basta così.'
            }
        ]);

        const { getByText, queryByText } = renderWithProviders(<IdiomDetail />);
        await waitFor(() => {
            expect(getByText('More context phrases')).toBeTruthy();
        });

        fireEvent.press(getByText('More context phrases'));

        await waitFor(() => {
            expect(queryByText("It's getting late, let's call it a day.")).toBeTruthy();
            expect(queryByText("I'm tired, let's call it a day.")).toBeTruthy();
        });
    });

    it('toggles favorite state when star icon is pressed', async () => {
        mockedFetchTranslation.mockResolvedValue({
            isIdiom: true,
            isOffensive: false,
            isIdiomVerified: true,
            translations: [],
        });
    
        mockedAddIdiomVocabulary.mockResolvedValue({ favorite: true });
    
        const { getByTestId, queryByTestId } = renderWithProviders(<IdiomDetail />);
    
        await waitFor(() => {
            expect(getByTestId('favorite-icon')).toBeTruthy();
        });
    
        const iconBefore = getByTestId('favorite-icon');
        expect(iconBefore.props.style[0].color).toBe(COLORS.secondary);
    
        fireEvent.press(getByTestId('favorite-icon'));
    
        expect(getByTestId('favorite-spinner')).toBeTruthy();
    
        await waitFor(() => {
            const iconAfter = getByTestId('favorite-icon');
            expect(iconAfter.props.style[0].color).toBe(COLORS.lightBulb);
            expect(queryByTestId('favorite-spinner')).toBeNull();
        });
    });          

    it('renders ErrorView for invalid idiom', async () => {
        // Mock fetchTranslation response for an invalid idiom
        mockedFetchTranslation.mockResolvedValue({
            isIdiom: false,
            isOffensive: false,
            isIdiomVerified: false,
            translations: []
        });

        const { getByText } = renderWithProviders(<IdiomDetail />);
        await waitFor(() => {
            // The error view text is expected to include a message indicating the idiom is not recognized or is offensive
            expect(getByText(/is either not recognized or is offensive/)).toBeTruthy();
        });

    });


    it('displays Snackbar on fetch error', async () => {
         // Simulate a rejected fetchTranslation promise to simulate an API error
        mockedFetchTranslation.mockRejectedValue(new Error('API error'));

        const { getByText } = renderWithProviders(<IdiomDetail />);
        await waitFor(() => {
            // Check for an error message indicating that an error occurred during the translation fetching process
            expect(getByText(/Error during the translation/i)).toBeTruthy();
        });
    });

    it('navigates back when back button is pressed', async () => {
        const mockGoBack = jest.fn();
        mockedUseNavigation.mockReturnValue({ goBack: mockGoBack });

        mockedFetchTranslation.mockResolvedValue({
            isIdiom: true,
            isOffensive: false,
            isIdiomVerified: true,
            translations: []
        });

        const { getByTestId } = renderWithProviders(<IdiomDetail />);
        await waitFor(() => {
            // Simulate pressing the back button by firing a press event on the element with testID 'back-button'
            fireEvent.press(getByTestId('back-button'));
            // Assert that the mocked goBack function is called after pressing the back button.
            expect(mockGoBack).toHaveBeenCalled();
        });

        
    });

});