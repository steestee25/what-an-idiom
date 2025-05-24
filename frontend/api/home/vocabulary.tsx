/**
 * Marks an idiom as favorite, inserting it into the user's vocabulary
 *
 * @param {string} context - The current context, which contains the idiom, source language, target language and the respective translations + context phrases
 * @param {string} token - The Clerk authentication token.
 * @returns {Promise<Object>} The parsed JSON response from the server.
 * @throws Will throw an error if the network response is not OK.
 */
export async function addIdiomVocabulary(context: string, token: string | null) {
    try {
        const serverUrl = process.env.EXPO_PUBLIC_REACT_APP_API_URL;
        const response = await fetch(`${serverUrl}/vocabulary/favoriteIdiom`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: context
        });

        if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
};

/**
 * Retrieves the user's vocabulary for a specific language pair
 *
 * @param {string} token - The Clerk authentication token.
 * @param {string} sourceLanguage - The source language code (e.g., 'eng').
 * @param {string} targetLanguage - The target language code (e.g., 'ita').
 * @returns {Promise<Object>} The parsed JSON response containing the user's vocabulary.
 * @throws Will throw an error if the network response is not OK.
 */
export async function getVocabulary(token: string | null, sourceLanguage: string | null, targetLanguage: string | null) {
    try {
        const serverUrl = process.env.EXPO_PUBLIC_REACT_APP_API_URL;
        const response = await fetch(`${serverUrl}/vocabulary/${sourceLanguage}/${targetLanguage}`, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        });

        if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        throw error;
    }
};