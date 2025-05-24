const { translate, moreContexts, _resetClientsForTest } = require('../services/translationService');
const neo4j = require('neo4j-driver');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { translationSchema, moreContextsSchema } = require('../schemas/idiom');

jest.mock('neo4j-driver');
jest.mock('@google/generative-ai');

describe('translate', () => {
  let mockSession;
  let mockDriver;
  let mockModel;
  let mockAIClient;

  beforeAll(() => {
    // Mock Neo4j driver and session
    mockSession = { run: jest.fn(), close: jest.fn() };
    mockDriver = { session: jest.fn(() => mockSession) };
    neo4j.driver.mockReturnValue(mockDriver);

    // Mock AI client and model
    mockModel = { generateContent: jest.fn() };
    mockAIClient = { getGenerativeModel: jest.fn(() => mockModel) };
    GoogleGenerativeAI.mockImplementation(() => mockAIClient);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.NEO4J_URI;
    delete process.env.NEO4J_USERNAME;
    delete process.env.NEO4J_PASSWORD;

    _resetClientsForTest();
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
    // Mock record
    mockSession.run.mockResolvedValue({ records: [{ get: () => fakeResult }] });

    const result = await translate('break a leg');

    expect(mockSession.run).toHaveBeenCalled();
    expect(result).toEqual(fakeResult);
    expect(mockSession.close).toHaveBeenCalled();
    expect(mockAIClient.getGenerativeModel).not.toHaveBeenCalled();
  });

  it('falls back to Gemini API when no Neo4j records', async () => {
    mockSession.run.mockResolvedValue({ records: [] });
    const aiResponse = { response: { text: () => JSON.stringify([{ translation: 'In bocca al lupo' }]) } };
    mockModel.generateContent.mockResolvedValue(aiResponse);

    const result = await translate('good luck');

    expect(mockSession.run).toHaveBeenCalled();
    expect(mockAIClient.getGenerativeModel).toHaveBeenCalledWith({
      model: 'gemini-2.0-flash',
      generationConfig: expect.objectContaining({ responseSchema: translationSchema }),
    });
    expect(mockModel.generateContent).toHaveBeenCalled();
    expect(result).toEqual([{ translation: 'In bocca al lupo' }]);
    expect(mockSession.close).toHaveBeenCalled();
  });

  it('throws error on Neo4j query failure', async () => {
    mockSession.run.mockRejectedValue(new Error('DB fail'));

    await expect(translate('test')).rejects.toThrow('Neo4j query error: DB fail');
    expect(mockSession.close).toHaveBeenCalled();
  });

  it('throws error on Gemini API failure', async () => {
    mockSession.run.mockResolvedValue({ records: [] });
    mockModel.generateContent.mockRejectedValue(new Error('AI fail'));

    await expect(translate('test')).rejects.toThrow('Error calling Gemini API: AI fail');
    expect(mockSession.close).toHaveBeenCalled();
  });
});

describe('moreContexts', () => {
  let mockModel;
  let mockAIClient;

  beforeAll(() => {
    mockModel = { generateContent: jest.fn() };
    mockAIClient = { getGenerativeModel: jest.fn(() => mockModel) };
    GoogleGenerativeAI.mockImplementation(() => mockAIClient);
  });

  beforeEach(() => {
    jest.clearAllMocks();

    _resetClientsForTest();
  });

  it('get more contexts when calling moreContexts', async () => {
    const aiResponse = {
      response: {
        text: () => JSON.stringify([
          {
            translation: "Basta per oggi",
            examplePhraseSourceLanguage: "It's getting late, let's call it a day.",
            examplePhraseTargetLanguage: "Si sta facendo tardi, basta per oggi."
          },
          {
            translation: "Basta così",
            examplePhraseSourceLanguage: "I'm tired, let's call it a day.",
            examplePhraseTargetLanguage: "Sono stanco, basta così."
          }
        ])
      }
    };
    mockModel.generateContent.mockResolvedValue(aiResponse);

    const currentTranslations = JSON.parse(aiResponse.response.text());
    const result = await moreContexts('call it a day', currentTranslations);

    expect(mockAIClient.getGenerativeModel).toHaveBeenCalledWith({
      model: 'gemini-2.0-flash',
      generationConfig: expect.objectContaining({ responseSchema: moreContextsSchema }),
    });
    expect(mockModel.generateContent).toHaveBeenCalled();
    expect(result).toEqual([
      {
        translation: "Basta per oggi",
        examplePhraseSourceLanguage: "It's getting late, let's call it a day.",
        examplePhraseTargetLanguage: "Si sta facendo tardi, basta per oggi."
      },
      {
        translation: "Basta così",
        examplePhraseSourceLanguage: "I'm tired, let's call it a day.",
        examplePhraseTargetLanguage: "Sono stanco, basta così."
      }
    ]);
  });

  it('throws error on Gemini API failure', async () => {
    mockModel.generateContent.mockRejectedValue(new Error('AI fail'));

    await expect(moreContexts('test', [
      {
        translation: "Basta per oggi",
        examplePhraseSourceLanguage: "It's getting late, let's call it a day.",
        examplePhraseTargetLanguage: "Si sta facendo tardi, basta per oggi."
      },
      {
        translation: "Basta così",
        examplePhraseSourceLanguage: "I'm tired, let's call it a day.",
        examplePhraseTargetLanguage: "Sono stanco, basta così."
      }
    ])).rejects.toThrow('Error calling Gemini API: AI fail');
  });
});
