process.env.ADMIN = 'admin@example.com';

const neo4j = require('neo4j-driver');
const vocabularyService = require('../services/vocabularyService');
const vocabularyQueries = require('../queries/vocabularyQueries');
const userQueries = require('../queries/userQueries');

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
      { translation: 'chiuderla', examplePhraseSourceLanguage: "Let's call it a day", examplePhraseTargetLanguage: 'Chiudiamola qui' }
    ]
  };

  it('should favorite idiom as admin when not already favorite', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [] })   // checkIfIdiomAlreadyFavorite
      .mockResolvedValueOnce({ records: [{}] })// checkIfUserIsAdmin
      .mockResolvedValueOnce({});              // setFavoriteIdiomAdmin

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'admin@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      2,
      userQueries.checkIfUserIsAdmin,
      { userEmail: 'admin@example.com' }
    );
    const adminQuery = vocabularyQueries.setFavoriteIdiomAdmin(
      idiomObj.idiom,
      idiomObj.sourceLanguage,
      idiomObj.targetLanguage,
      idiomObj.translations
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(3, adminQuery);
    expect(mockSession.close).toHaveBeenCalled();
    expect(result).toBe(true);
  });

  it('should favorite idiom for user from verified vocabulary when not favorite', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [] })   // no favorite
      .mockResolvedValueOnce({ records: [] })   // checkIfUserIsAdmin -> not admin
      .mockResolvedValueOnce({ records: [{}] })// checkIfIdiomInVerifiedVocabulary
      .mockResolvedValueOnce({});              // setFavoriteIdiomUserFromVerifiedVocabulary

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.checkIfIdiomInVerifiedVocabulary,
      { idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(
      4,
      vocabularyQueries.setFavoriteIdiomUserFromVerifiedVocabulary,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(true);
  });

  it('should favorite idiom for user with new vocabulary when not verified', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [] })   // no favorite
      .mockResolvedValueOnce({ records: [] })   // checkIfUserIsAdmin -> not admin
      .mockResolvedValueOnce({ records: [] })   // checkIfIdiomInVerifiedVocabulary -> not verified
      .mockResolvedValueOnce({});              // setFavoriteIdiomUser

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    const userQuery = vocabularyQueries.setFavoriteIdiomUser(
      'user@example.com',
      idiomObj.idiom,
      idiomObj.sourceLanguage,
      idiomObj.targetLanguage,
      idiomObj.translations
    );
    expect(mockSession.run).toHaveBeenNthCalledWith(4, userQuery);
    expect(result).toBe(true);
  });

  it('should unfavorite idiom for non-admin user from verified vocabulary when already favorite', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [{}] }) // already favorite
      // userEmail !== ADMIN
      .mockResolvedValueOnce({ records: [{}] }) // checkIfIdiomInVerifiedVocabulary
      .mockResolvedValueOnce({});              // removeFavoriteIdiomUserFromVerifiedVocabulary

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.removeFavoriteIdiomUserFromVerifiedVocabulary,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  it('should unfavorite idiom for non-admin user when no verified', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [{}] }) // favorite
      .mockResolvedValueOnce({ records: [] })   // no verified
      .mockResolvedValueOnce({});              // removeFavoriteIdiomUser

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      3,
      vocabularyQueries.removeFavoriteIdiomUser,
      { userEmail: 'user@example.com', idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  it('should unfavorite idiom for admin user when already favorite', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [{}] }) // already favorite
      .mockResolvedValueOnce({});              // removeFavoriteIdiomAdmin

    const result = await vocabularyService.addIdiomVocabulary(idiomObj, 'admin@example.com');

    expect(mockSession.run).toHaveBeenNthCalledWith(
      2,
      vocabularyQueries.removeFavoriteIdiomAdmin,
      { idiom: idiomObj.idiom, sourceLanguage: idiomObj.sourceLanguage }
    );
    expect(result).toBe(false);
  });

  it('should close session and propagate errors', async () => {
    mockSession.run.mockRejectedValue(new Error('Neo4j down'));
    await expect(
      vocabularyService.addIdiomVocabulary(idiomObj, 'user@example.com')
    ).rejects.toThrow('Neo4j down');

    expect(mockSession.close).toHaveBeenCalled();
  });
});
