const vocabularyService = require('../services/vocabularyService');
const { users } = require('@clerk/clerk-sdk-node');
const Ajv = require('ajv');

// Mock dependencies
jest.mock('../services/vocabularyService');
jest.mock('@clerk/clerk-sdk-node', () => ({ users: { getUser: jest.fn() } }));
jest.mock('ajv');

// Setup AJV compile mock
const ajvCompileMock = jest.fn();
Ajv.mockImplementation(() => ({ compile: ajvCompileMock }));

// Import controller after mocking
const { addIdiomVocabulary } = require('../controllers/vocabularyController');

describe('addIdiomVocabulary', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    // Default AJV validator returns true
    ajvCompileMock.mockReturnValue(() => true);

    mockReq = { auth: { userId: 'user_1' }, body: { idiom: 'break_a_leg' } };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@ex.com' }] });
  });

  it('should return 400 if JSON parsing of body fails', async () => {
    // simulate body getter throwing
    Object.defineProperty(mockReq, 'body', { get: () => { throw new Error('Unexpected token'); } });

    await addIdiomVocabulary(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid JSON format' });
    // users.getUser is called before JSON parsing
    expect(users.getUser).toHaveBeenCalledWith('user_1');
    expect(vocabularyService.addIdiomVocabulary).not.toHaveBeenCalled();
  });

  it('should return 400 if validation fails', async () => {
    // Validator returns false
    ajvCompileMock.mockReturnValue(() => false);

    await addIdiomVocabulary(mockReq, mockRes);

    expect(users.getUser).toHaveBeenCalledWith('user_1');
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Invalid JSON format' });
    expect(vocabularyService.addIdiomVocabulary).not.toHaveBeenCalled();
  });

  it('should call service and return favorite on success', async () => {
    const favorite = { idiom: 'break_a_leg' };
    vocabularyService.addIdiomVocabulary.mockResolvedValue(favorite);

    await addIdiomVocabulary(mockReq, mockRes);

    expect(users.getUser).toHaveBeenCalledWith('user_1');
    expect(vocabularyService.addIdiomVocabulary)
      .toHaveBeenCalledWith({ idiom: 'break_a_leg' }, 'test@ex.com');
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith({ favorite });
  });

  it('should return 500 on service error', async () => {
    vocabularyService.addIdiomVocabulary.mockRejectedValue(new Error('DB down'));

    await addIdiomVocabulary(mockReq, mockRes);

    expect(users.getUser).toHaveBeenCalledWith('user_1');
    expect(vocabularyService.addIdiomVocabulary)
      .toHaveBeenCalledWith({ idiom: 'break_a_leg' }, 'test@ex.com');
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Internal Server Error', message: 'DB down' });
  });
});
