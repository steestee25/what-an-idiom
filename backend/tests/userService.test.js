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
    // First call: no user found
    // Second call: creation succeeds
    mockSession.run
      .mockResolvedValueOnce({ records: [] })  
      .mockResolvedValueOnce({});                

    await createUser('test@example.com');

    const calls = mockSession.run.mock.calls;
    expect(calls.length).toBe(2);

    // Check first call is the existence check
    expect(calls[0][0]).toMatch(/MATCH\s*\(u:User/);
    expect(calls[0][1]).toEqual({ userEmail: 'test@example.com' });

    // Check second call is the creation query
    expect(calls[1][0]).toMatch(/CREATE\s*\(u:User/);
    expect(calls[1][1]).toEqual({ userEmail: 'test@example.com' });

    expect(mockSession.close).toHaveBeenCalled();
  });

  it('should not create a user if one already exists', async () => {
    // Existence check returns a record, so no creation
    mockSession.run.mockResolvedValue({ records: [{}] });

    await createUser('test@example.com');

    const calls = mockSession.run.mock.calls;
    expect(calls.length).toBe(1);

    // Only existence check was called
    expect(calls[0][0]).toMatch(/MATCH\s*\(u:User/);
    expect(calls[0][1]).toEqual({ userEmail: 'test@example.com' });

    expect(mockSession.close).toHaveBeenCalled();
  });

  it('should throw an error when database interaction fails', async () => {
    // Simulate DB error on existence check
    mockSession.run.mockRejectedValue(new Error('DB error'));

    await expect(createUser('test@example.com')).rejects.toThrow('DB error');
    expect(mockSession.close).toHaveBeenCalled();
  });
});
