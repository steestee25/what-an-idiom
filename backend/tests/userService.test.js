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
});
