const { translateIdiom, moreContexts } = require('../controllers/translationController');
const translationService = require('../services/translationService');

jest.mock('../services/translationService');

describe('translateIdiom', () => {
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

describe('moreContexts', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      params: {},
      body: {}
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  it('should respond with 400 if idiom or currentTranslations is missing', async () => {
    // Case 1: no body at all
    await moreContexts(mockReq, mockRes);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing body data' });
    expect(translationService.moreContexts).not.toHaveBeenCalled();

    // Case 2: idiom provided but currentTranslations missing
    mockReq.body = { idiom: 'call_it_a_day' };
    mockRes.status.mockClear();
    mockRes.json.mockClear();
    await moreContexts(mockReq, mockRes);
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Missing body data' });
    expect(translationService.moreContexts).not.toHaveBeenCalled();
  });

  it('should call translationService.moreContexts and return contexts on success', async () => {
    const fakeCurrent = [
      { translation: 'Basta per oggi' },
      { translation: 'Basta così' }
    ];
    const fakeMore = [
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
    ];
    mockReq.body = {
      idiom: 'call_it_a_day',
      currentTranslations: fakeCurrent
    };
    translationService.moreContexts.mockResolvedValue(fakeMore);

    await moreContexts(mockReq, mockRes);

    expect(translationService.moreContexts).toHaveBeenCalledWith('call_it_a_day', fakeCurrent);
    expect(mockRes.json).toHaveBeenCalledWith(fakeMore);
    expect(mockRes.status).not.toHaveBeenCalled();
  });

  it('should respond with 500 on service error', async () => {
    mockReq.body = {
      idiom: 'call_it_a_day',
      currentTranslations: [{ translation: 'foo' }]
    };
    translationService.moreContexts.mockRejectedValue(new Error('Service failure'));

    await moreContexts(mockReq, mockRes);

    expect(translationService.moreContexts).toHaveBeenCalledWith(
      'call_it_a_day',
      [{ translation: 'foo' }]
    );
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service failure' });
  });
});