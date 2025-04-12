/**
 * Fetches translation data for a given idiom.
 *
 * @param {string} idiom - The idiom to look up.
 * @param {string} token - The Clerk authentication token.
 * @returns {Promise<Object>} The parsed JSON response from the server.
 * @throws Will throw an error if the network response is not OK.
 */
export async function fetchTranslation(idiom: string, token: string | null) {
    try {
      const encodedIdiom = encodeURIComponent(idiom);
      const response = await fetch(`https://what-an-idiom.vercel.app/translation/protected/${encodedIdiom}`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
  
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
  
      return await response.json();
    } catch (error) {
      console.error("Error fetching translation:", error);
      throw error;
    }
  }
  