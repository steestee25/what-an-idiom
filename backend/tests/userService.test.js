const { createUser } = require('../services/userService');
const neo4j = require('neo4j-driver');

jest.mock('neo4j-driver');

describe('User Service', () => {
  const mockSession = {
    run: jest.fn(),
    close: jest.fn(),
  };

  const mockDriver = {
    session: jest.fn(() => mockSession),
  };

  beforeAll(() => {
    neo4j.driver.mockReturnValue(mockDriver);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a user when none exists', async () => {
    mockSession.run
      .mockResolvedValueOnce({ records: [] })
      .mockResolvedValueOnce();

    await createUser('test@example.com');

    expect(mockSession.run).toHaveBeenCalledWith(expect.stringContaining('MATCH'));
    expect(mockSession.run).toHaveBeenCalledWith(expect.stringContaining('CREATE'));
    expect(mockSession.close).toHaveBeenCalled();
  });

  it('should not create a user if one already exists', async () => {
    mockSession.run.mockResolvedValue({ records: [{}] });

    await createUser('test@example.com');

    expect(mockSession.run).toHaveBeenCalledWith(expect.stringContaining('MATCH'));
    expect(mockSession.run).not.toHaveBeenCalledWith(expect.stringContaining('CREATE'));
    expect(mockSession.close).toHaveBeenCalled();
  });

  it('should throw an error when database interaction fails', async () => {
    mockSession.run.mockRejectedValue(new Error('DB error'));

    await expect(createUser('test@example.com')).rejects.toThrow('DB error');
    expect(mockSession.close).toHaveBeenCalled();
  });
});
