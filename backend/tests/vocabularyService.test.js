// Set admin email for environment variable
process.env.ADMIN = 'admin@example.com';

const neo4j = require('neo4j-driver');
const vocabularyService = require('../services/vocabularyService');
const vocabularyQueries = require('../queries/vocabularyQueries');

// Mock neo4j driver
jest.mock('neo4j-driver');

describe('vocabularyService.addIdiomVocabulary', () => {
  let mockSession;
  let mockDriver;

  beforeAll(() => {
    mockSession = { run: jest.fn(), close: jest.fn() };
    mockDriver = { session: jest.fn(() => mockSession) };
    neo4j.driver.mockReturnValue(mockDriver);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => {
    delete process.env.ADMIN;
  });

  const idiomObj = {
    idiom: 'call_it_a_day',
    sourceLanguage: 'en',
    targetLanguage: 'it',
    translations: [
      {
        translation: 'chiuderla',
        examplePhraseSourceLanguage: "Let's call it a day",
        examplePhraseTargetLanguage: 'Chiudiamola qui',
      },
    ],
  };

  // Test that admin can favorite idiom when not already favorite
  it('should favorite idiom as admin when not already favorite', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite
      .mockResolvedValueOnce({ records: [] })
      // 2) setFavoriteIdiomAdmin
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'admin@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      1,
      vocabularyQueries.checkIfIdiomAlreadyFavorite,
      { userEmail: 'admin@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );

    const adminQuery = vocabularyQueries.setFavoriteIdiomAdmin(
      idiomObj.idiom,
      idiomObj.sourceLanguage,
      idiomObj.targetLanguage,
      idiomObj.translations
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(2, adminQuery);

    expect(mockSession.close).toHaveBeenCalled();
    expect(result).toBe(true);
  });

  // Test that user favorites idiom from verified vocabulary when not already favorite
  it('should favorite idiom for user from verified vocabulary when not favorite', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite
      .mockResolvedValueOnce({ records: [] })
      // 2) checkIfIdiomInVerifiedVocabulary → found
      .mockResolvedValueOnce({ records: [{}] })
      // 3) setFavoriteIdiomUserFromVerifiedVocabulary
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      2,
      vocabularyQueries.checkIfIdiomInVerifiedVocabulary,
      { idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.setFavoriteIdiomUserFromVerifiedVocabulary,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(true);
  });

  // Test that user favorites idiom with new vocabulary when not verified
  it('should favorite idiom for user with new vocabulary when not verified', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite
      .mockResolvedValueOnce({ records: [] })
      // 2) checkIfIdiomInVerifiedVocabulary → not found
      .mockResolvedValueOnce({ records: [] })
      // 3) setFavoriteIdiomUser
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    const userQuery = vocabularyQueries.setFavoriteIdiomUser(
      'user@example.com',
      idiomObj.idiom,
      idiomObj.sourceLanguage,
      idiomObj.targetLanguage,
      idiomObj.translations
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(3, userQuery);
    expect(result).toBe(true);
  });

  // Test that user unfavorites idiom from verified vocabulary when already favorite
  it('should unfavorite idiom for non-admin user from verified vocabulary when already favorite', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite → already favorite
      .mockResolvedValueOnce({ records: [{}] })
      // 2) checkIfIdiomInVerifiedVocabulary → found
      .mockResolvedValueOnce({ records: [{}] })
      // 3) removeFavoriteIdiomUserFromVerifiedVocabulary
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.removeFavoriteIdiomUserFromVerifiedVocabulary,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  // Test that user unfavorites idiom when not verified and already favorite
  it('should unfavorite idiom for non-admin user when no verified', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite → already favorite
      .mockResolvedValueOnce({ records: [{}] })
      // 2) checkIfIdiomInVerifiedVocabulary → not found
      .mockResolvedValueOnce({ records: [] })
      // 3) removeFavoriteIdiomUser
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.removeFavoriteIdiomUser,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  // Test that admin unfavorites idiom when already favorite
  it('should unfavorite idiom for admin user when already favorite', async () => {
    mockSession.run
      // 1) checkIfIdiomAlreadyFavorite → already favorite
      .mockResolvedValueOnce({ records: [{}] })
      // 2) removeFavoriteIdiomAdmin
      .mockResolvedValueOnce({});

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'admin@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      2,
      vocabularyQueries.removeFavoriteIdiomAdmin,
      { idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  // Test that session is closed and errors are propagated
  it('should close session and propagate errors', async () => {
    mockSession.run.mockRejectedValue(new Error('Neo4j down'));

    await expect(
      vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com')
    ).rejects.toThrow('Neo4j down');

    expect(mockSession.close).toHaveBeenCalled();
  });
});
