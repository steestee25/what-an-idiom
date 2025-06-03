const { translateIdiom, moreContexts } = require('../controllers/translationController');
const translationService = require('../services/translationService');
const { users } = require('@clerk/clerk-sdk-node');

// Mock the external dependencies
jest.mock('../services/translationService');
jest.mock('@clerk/clerk-sdk-node', () => ({ users: { getUser: jest.fn() } }));

describe('translateIdiom', () => {
  let mockReq;
  let mockRes;

    // Set up fresh mocks before each test
  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      params: {},
      auth: {},
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

    // Test that 400 is returned if the idiom parameter is missing
  it('should respond with 400 if idiom param is missing', async () => {
    await translateIdiom(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing idiom parameter' });
    expect(users.getUser).not.toHaveBeenCalled();
    expect(translationService.translate).not.toHaveBeenCalled();
  });

    // Test that translationService is called and translations are returned on success
  it('should call translationService and return translations on success', async () => {
    const fakeTranslations = { en: 'break a leg', es: '¡mucha mierda!' };
    mockReq.params.idiom = 'good_luck';
    mockReq.auth.userId = 'user_123';
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    translationService.translate.mockResolvedValue(fakeTranslations);

    await translateIdiom(mockReq, mockRes);

    expect(users.getUser).toHaveBeenCalledWith('user_123');
    expect(translationService.translate).toHaveBeenCalledWith('good_luck', 'test@example.com');
    expect(mockRes.json).toHaveBeenCalledWith(fakeTranslations);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

    // Test that 500 is returned if the translation service throws an error
  it('should respond with 500 on service error', async () => {
    mockReq.params.idiom = 'good_luck';
    mockReq.auth.userId = 'user_123';
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    translationService.translate.mockRejectedValue(new Error('Service failure'));

    await translateIdiom(mockReq, mockRes);

    expect(users.getUser).toHaveBeenCalledWith('user_123');
    expect(translationService.translate).toHaveBeenCalledWith('good_luck', 'test@example.com');
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service failure' });
  });
});

describe('moreContexts', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = { body: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  // Test that 400 is returned if idiom or currentTranslations are missing
  it('should respond with 400 if idiom or currentTranslations is missing', async () => {
    // No body data
    await moreContexts(mockReq, mockRes);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing body data' });
    expect(translationService.moreContexts).not.toHaveBeenCalled();

    // Only idiom provided
    mockReq.body = { idiom: 'call_it_a_day' };
    mockRes.status.mockClear();
    mockRes.json.mockClear();

    await moreContexts(mockReq, mockRes);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing body data' });
    expect(translationService.moreContexts).not.toHaveBeenCalled();
  });

  // Test that translationService.moreContexts is called and contexts are returned on success
  it('should call translationService.moreContexts and return contexts on success', async () => {
    const fakeCurrent = [{ translation: 'Basta per oggi' }];
    const fakeMore = [{ translation: 'Basta per oggi', examplePhraseSourceLanguage: '...', examplePhraseTargetLanguage: '...' }];
    mockReq.body = { idiom: 'call_it_a_day', currentTranslations: fakeCurrent };
    translationService.moreContexts.mockResolvedValue(fakeMore);

    await moreContexts(mockReq, mockRes);

    expect(translationService.moreContexts).toHaveBeenCalledWith('call_it_a_day', fakeCurrent);
    expect(mockRes.json).toHaveBeenCalledWith(fakeMore);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  // Test that 500 is returned if the translation service throws an error
  it('should respond with 500 on service error', async () => {
    const curr = [{ translation: 'foo' }];
    mockReq.body = { idiom: 'call_it_a_day', currentTranslations: curr };
    translationService.moreContexts.mockRejectedValue(new Error('Service failure'));

    await moreContexts(mockReq, mockRes);

    expect(translationService.moreContexts).toHaveBeenCalledWith('call_it_a_day', curr);
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service failure' });
  });
});
