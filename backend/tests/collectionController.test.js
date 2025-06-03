const collectionController = require('../controllers/collectionController');
const collectionService = require('../services/collectionService');
const { users } = require('@clerk/clerk-sdk-node');

// Mock external services
jest.mock('../services/collectionService');
jest.mock('@clerk/clerk-sdk-node');

describe('createCollection', () => {
  let req, res;

  beforeEach(() => {
    // Suppress console output during tests
    jest.spyOn(console, 'error').mockImplementation(() => { });
    jest.spyOn(console, 'log').mockImplementation(() => { });

    // Set up default request and response objects
    req = {
      body: {
        collectionName: 'Test Collection',
        isPublic: true,
        sourceLanguage: 'eng',
        targetLanguage: 'ita',
      },
      auth: {
        userId: 'user_123'
      }

    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    // Mock user email lookup
    users.getUser.mockResolvedValue({
      emailAddresses: [{ emailAddress: 'test@example.com' }],
    });
  });

  // Test that 400 is returned when body data is missing
  it('should return 400 if body data is missing', async () => {
    req.body = {};

    await collectionController.createCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Missing body data' });
  });

  // Test that service is called and 200 is returned on success
  it('should call collectionService and return 200 on success', async () => {
    await collectionController.createCollection(req, res);

    expect(users.getUser).toHaveBeenCalledWith('user_123');
    expect(collectionService.createCollection).toHaveBeenCalledWith(
      'Test Collection',
      'test@example.com',
      true,
      'eng',
      'ita'
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ message: 'OK' });
  });

  // Test that 500 is returned when user lookup fails
  it('should return 500 if there is a server error', async () => {
    users.getUser.mockRejectedValue(new Error('User fetch failed'));

    await collectionController.createCollection(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'User fetch failed' });
  });
});


describe('getCollections', () => {
  let req, res;

  beforeEach(() => {
        // Suppress console output during tests
    jest.spyOn(console, 'error').mockImplementation(() => { });
    jest.spyOn(console, 'log').mockImplementation(() => { });
    
        // Set up default request and response objects
    req = {
      params: {
        sourceLanguage: 'eng',
        targetLanguage: 'ita',
      },
      auth: {
        userId: 'user_123'
      }
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    users.getUser.mockResolvedValue({
      emailAddresses: [{ emailAddress: 'test@example.com' }],
    });
  });

  // Test that 400 is returned if source or target language is missing
  it('should return 400 if source or target language is missing', async () => {
    req.params = {};

    await collectionController.getCollections(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid JSON format' });
  });
  
  // Test that service is called and 200 is returned on success
  it('should call collectionService and return 200 on success', async () => {
    const mockVocabulary = [{ id: 1, name: 'Sample Collection' }];
    collectionService.getCollections.mockResolvedValue(mockVocabulary);

    await collectionController.getCollections(req, res);

    expect(users.getUser).toHaveBeenCalledWith('user_123');
    expect(collectionService.getCollections).toHaveBeenCalledWith(
      'test@example.com',
      'eng',
      'ita'
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(mockVocabulary);
  });

  // Test that 500 is returned if service throws an error
  it('should return 500 if there is a server error', async () => {
    collectionService.getCollections.mockRejectedValue(new Error('Something went wrong'));

    await collectionController.getCollections(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Internal Server Error',
      message: 'Something went wrong',
    });
  });
});
