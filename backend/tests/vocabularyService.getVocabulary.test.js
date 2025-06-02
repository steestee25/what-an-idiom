
const neo4j = require('neo4j-driver');
const vocabularyService = require('../services/vocabularyService');
const vocabularyQueries = require('../queries/vocabularyQueries');

// Mock neo4j driver
jest.mock('neo4j-driver');

describe('vocabularyService.getVocabulary', () => {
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

  // Mock data
  const userEmail = 'user@example.com';
  const sourceLanguage = 'eng';
  const targetLanguage = 'ita';

  const mockIdioms = [
    {
      idiom: 'Call it a day',
      sourceLanguage: 'eng',
      targetLanguage: 'ita',
      isIdiomVerified: true,
      translations: [
        {
          translation: 'Farla finita per oggi',
          examplePhraseSourceLanguage: "Let's <<call it a day>> and go home.",
          examplePhraseTargetLanguage: "<<Facciamola finita per oggi>> e andiamo a casa."
        },
        {
          translation: 'Chiudere bottega',
          examplePhraseSourceLanguage: "It's getting late, let's <<call it a day>> and go home.",
          examplePhraseTargetLanguage: "Si sta facendo tardi, <<chiudiamo bottega>> e andiamo a casa."
        }
      ]
    }
  ];

  // Test that idioms are returned when query returns records
  it('should return idioms from query result', async () => {
    mockSession.run.mockResolvedValueOnce({
      records: [
        {
          get: jest.fn().mockReturnValue(mockIdioms)
        }
      ]
    });

    const result = await vocabularyService.getVocabulary(userEmail, sourceLanguage, targetLanguage);

    expect(mockSession.run).toHaveBeenCalledWith(
      vocabularyQueries.getVocabulary,
      { userEmail, sourceLanguage, targetLanguage }
    );
    expect(mockSession.close).toHaveBeenCalled();
    expect(result).toEqual(mockIdioms);
  });

  // Test that an empty array is returned when query yields no records
  it('should return empty array if no idioms in query result', async () => {
    mockSession.run.mockResolvedValueOnce({
      records: []
    });

    const result = await vocabularyService.getVocabulary(userEmail, sourceLanguage, targetLanguage);

    expect(mockSession.run).toHaveBeenCalledWith(
      vocabularyQueries.getVocabulary,
      { userEmail, sourceLanguage, targetLanguage }
    );
    expect(mockSession.close).toHaveBeenCalled();
    expect(result).toEqual([]);
  });

  // Test that errors from session.run are propagated
  it('should propagate error if session.run throws', async () => {
    mockSession.run.mockRejectedValue(new Error('Neo4j down'));

    await expect(
      vocabularyService.getVocabulary(userEmail, sourceLanguage, targetLanguage)
    ).rejects.toThrow('Neo4j down');

    expect(mockSession.close).toHaveBeenCalled();
  });
});
