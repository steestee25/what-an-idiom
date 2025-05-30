/**
 * Creates a new collection with the given parameters.
 *
 * @param {string} token - The Clerk authentication token.
 * @param {string} collectionName - The name of the collection to create.
 * @param {boolean} isPublic - Whether the collection should be public.
 * @param {string} sourceLanguage - The source language of the collection.
 * @param {string} targetLanguage - The target language of the collection.
 * @returns {Promise<Object>} The parsed JSON response from the server.
 * @throws Will throw an error if the network response is not OK.
 */
export async function createCollection(token: string | null, collectionName: string | null, isPublic: boolean | null, sourceLanguage: string | null, targetLanguage: string | null) {
  try {
    const serverUrl = process.env.EXPO_PUBLIC_REACT_APP_API_URL;
    const response = await fetch(`${serverUrl}/collection/createCollection`, {
      method: "POST",
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        collectionName,
        isPublic,
        sourceLanguage,
        targetLanguage,
      }),
    });
    console.log("error", response);
    
    if (!response.ok) {
      throw new Error(`Network response was not ok: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
};

export async function getCollections(token: string | null, sourceLanguage: string | null, targetLanguage: string | null) {
      try {
        const serverUrl = process.env.EXPO_PUBLIC_REACT_APP_API_URL;
        const response = await fetch(`${serverUrl}/collection/${sourceLanguage}/${targetLanguage}`, {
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