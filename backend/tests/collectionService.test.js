const neo4j = require('neo4j-driver');
const collectionService = require('../services/collectionService');
const collectionQueries = require('../queries/collectionQueries');

// Mock the Neo4j driver
jest.mock('neo4j-driver');

describe('collectionService.createCollection', () => {
  let mockSession;
  let mockDriver;

  beforeAll(() => {
    // Set up mocked Neo4j session and driver
    mockSession = { run: jest.fn(), close: jest.fn() };
    mockDriver = { session: jest.fn(() => mockSession) };
    neo4j.driver.mockReturnValue(mockDriver);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const collectionName = 'Test Collection';
  const userEmail = 'user@example.com';
  const isPublic = true;
  const sourceLanguage = 'eng';
  const targetLanguage = 'ita';

  // Test that collection is created with user query for regular users
  it('should run createCollectionByUser query for regular user', async () => {
    await collectionService.createCollection(
      collectionName,
      userEmail,
      isPublic,
      sourceLanguage,
      targetLanguage
    );

    expect(mockSession.run).toHaveBeenCalledWith(
      collectionQueries.createCollectionByUser,
      { collectionName, userEmail, isPublic, sourceLanguage, targetLanguage }
    );
    expect(mockSession.close).toHaveBeenCalled();
  });

  // Test that collection is created with admin query for admin users
  it('should run createCollectionByAdmin query for admin user', async () => {
    process.env.ADMIN = userEmail;

    await collectionService.createCollection(
      collectionName,
      userEmail,
      isPublic,
      sourceLanguage,
      targetLanguage
    );

    expect(mockSession.run).toHaveBeenCalledWith(
      collectionQueries.createCollectionByAdmin,
      { collectionName, isPublic, sourceLanguage, targetLanguage }
    );
    expect(mockSession.close).toHaveBeenCalled();
  });

  // Test that error is thrown when session.run fails
  it('should throw error if session.run fails', async () => {
    const errorMessage = 'Neo4j connection error';
    mockSession.run.mockRejectedValue(new Error(errorMessage));

    await expect(
      collectionService.createCollection(
        collectionName,
        userEmail,
        isPublic,
        sourceLanguage,
        targetLanguage
      )
    ).rejects.toThrow(`Neo4j query error: ${errorMessage}`);

    expect(mockSession.close).toHaveBeenCalled();
  });
});
