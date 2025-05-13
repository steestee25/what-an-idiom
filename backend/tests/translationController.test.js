const { translateIdiom } = require('../controllers/translationController');
const translationService = require('../services/translationService');

jest.mock('../services/translationService');

describe('Translation Controller', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      params: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  it('should respond with 400 if idiom param is missing', async () => {
    await translateIdiom(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing idiom parameter' });
    expect(translationService.translate).not.toHaveBeenCalled();
  });

  it('should call translationService and return translations on success', async () => {
    const fakeTranslations = { en: 'break a leg', it: 'buona fortuna' };
    mockReq.params.idiom = 'good_luck';
    translationService.translate.mockResolvedValue(fakeTranslations);

    await translateIdiom(mockReq, mockRes);

    expect(translationService.translate).toHaveBeenCalledWith('good_luck');
    expect(mockRes.json).toHaveBeenCalledWith(fakeTranslations);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('should respond with 500 on service error', async () => {
    mockReq.params.idiom = 'good_luck';
    translationService.translate.mockRejectedValue(new Error('Service failure'));

    await translateIdiom(mockReq, mockRes);

    expect(translationService.translate).toHaveBeenCalledWith('good_luck');
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service failure' });
  });
});
