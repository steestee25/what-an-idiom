const { translate } = require('../services/translationService');
const neo4j = require('neo4j-driver');
const { GoogleGenerativeAI } = require('@google/generative-ai');

jest.mock('neo4j-driver');
jest.mock('@google/generative-ai');

describe('translateService', () => {
  let mockSession;
  let mockDriver;
  let mockModel;
  let mockAIClient;

  beforeAll(() => {
    mockSession = { run: jest.fn(), close: jest.fn() };
    mockDriver = { session: jest.fn(() => mockSession) };
    neo4j.driver.mockReturnValue(mockDriver);

    mockModel = { generateContent: jest.fn() };
    mockAIClient = { getGenerativeModel: jest.fn(() => mockModel) };
    GoogleGenerativeAI.mockImplementation(() => mockAIClient);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.NEO4J_URI;
    delete process.env.NEO4J_USERNAME;
    delete process.env.NEO4J_PASSWORD;
  });

  it('returns Neo4j translation when available', async () => {
    const fakeResult = {
      isIdiom: true,
      isOffensive: false,
      isIdiomVerified: true,
      idiom: 'break a leg',
      sourceLanguage: 'en',
      targetLanguage: 'it',
      translations: [],
    };

    mockSession.run.mockResolvedValue({ records: [{ get: () => fakeResult }] });

    const result = await translate('break a leg');

    expect(mockSession.run).toHaveBeenCalled();
    expect(result).toEqual(fakeResult);
    expect(mockSession.close).toHaveBeenCalled();
    expect(mockAIClient.getGenerativeModel).not.toHaveBeenCalled();
  });
});
