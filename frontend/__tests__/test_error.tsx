import React from 'react';
import { render } from '@testing-library/react-native';
import Error from '../app/(tabs)/home/error';

describe('Error Component', () => {
    // Sample idiom to pass as a prop for testing
    const sampleIdiom = 'In the orange';

    // Test that verifies the complete error message is correctly rendered
    test('renders error message with idiom', () => {
        const { getByText } = render(<Error idiom={sampleIdiom} />);

        // Check if the full error message is displayed
        expect(getByText(`This idiom ${sampleIdiom} is either not recognized or is offensive.`)).toBeTruthy();
    });

    // Test to ensure the idiom itself is rendered 
    test('renders highlighted idiom within error message', () => {
        const { getByText } = render(<Error idiom={sampleIdiom} />);

        // Check if the idiom text is rendered
        expect(getByText(sampleIdiom)).toBeTruthy();
    });

    // Test to verify that the illustration image is rendered properly
    test('renders error illustration image', () => {
        const { getByTestId } = render(<Error idiom={sampleIdiom} />);

        // Check if the image with testID 'error-image' is rendered
        expect(getByTestId('error-image')).toBeTruthy();
    });
});
