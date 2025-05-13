/**
 * Creates a new user on the backend.
 *
 * @param {string} token - The authentication token obtained from Clerk.
 * @returns {Promise<Object>} The response data from the server.
 * @throws Will throw an error if the request fails.
 */
export async function createUser(token: string | null) {
    try {
      const serverUrl = process.env.EXPO_PUBLIC_REACT_APP_API_URL;
      const response = await fetch(`${serverUrl}/user/createUser`, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
  
      if (!response.ok) {
        throw new Error(`Failed to create user: ${response.statusText}`);
      }
  
      return await response.json();
    } catch (error) {
      throw error;
    }
  }
  