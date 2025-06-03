const neo4j = require('neo4j-driver');
const collectionService = require('../services/collectionService');
const collectionQueries = require('../queries/collectionQueries');

// Mock the neo4j driver
jest.mock('neo4j-driver');

describe('collectionService.getCollections', () => {
  let mockSession;
  let mockDriver;

  // Set up the mock driver and session before all tests
  beforeAll(() => {
    mockSession = { run: jest.fn(), close: jest.fn() };
    mockDriver = { session: jest.fn(() => mockSession) };
    neo4j.driver.mockReturnValue(mockDriver);
  });

  // Clear mocks before each test to ensure clean state
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Mock data for the tests
  const userEmail = 'user@example.com';
  const sourceLanguage = 'eng';
  const targetLanguage = 'ita';

  // Test that formatted collection records are returned correctly
  it('should return formatted collection records', async () => {
    const mockRecords = [
      {
        get: jest.fn((key) => {
          const data = {
            collectionName: 'My Collection',
            isPublic: true,
            createdByEmail: userEmail,
            isCollectionVerified: false,
            isPersonal: false,
            srcLang: sourceLanguage,
            tgtLang: targetLanguage
          };
          return data[key];
        })
      }
    ];

    mockSession.run.mockResolvedValue({ records: mockRecords });

    const collections = await collectionService.getCollections(userEmail, sourceLanguage, targetLanguage);

    expect(mockSession.run).toHaveBeenCalledWith(
      collectionQueries.getCollections,
      { userEmail, sourceLanguage, targetLanguage }
    );

    expect(collections).toEqual([
      {
        name: 'My Collection',
        isPublic: true,
        createdByEmail: userEmail,
        isCollectionVerified: false,
        isPersonal: false,
        sourceLanguage: sourceLanguage,
        targetLanguage: targetLanguage
      }
    ]);

    expect(mockSession.close).toHaveBeenCalled();
  });

  // Test that an empty array is returned if no collections are found
  it('should throw error if session.run fails', async () => {
    const errorMessage = 'Query failed';
    mockSession.run.mockRejectedValue(new Error(errorMessage));

    await expect(
      collectionService.getCollections(userEmail, sourceLanguage, targetLanguage)
    ).rejects.toThrow(errorMessage);

    expect(mockSession.close).toHaveBeenCalled();
  });
});
