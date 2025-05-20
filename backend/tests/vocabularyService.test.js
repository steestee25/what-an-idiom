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
});
