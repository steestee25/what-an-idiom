const { createUser } = require('../services/userService');
const neo4j = require('neo4j-driver');

// Mock the neo4j-driver module
jest.mock('neo4j-driver');

describe('User Service', () => {
  const mockSession = {
    run: jest.fn(),
    close: jest.fn(),
  };

  const mockDriver = {
    session: jest.fn(() => mockSession),
  };

  // Set up the mock driver before all tests
  beforeAll(() => {
    neo4j.driver.mockReturnValue(mockDriver);
  });

  // Clear mock history before each test
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test that a user is created when none exists
  it('should create a user when none exists', async () => {
    // First call: no user found
    // Second call: creation succeeds
    mockSession.run
      .mockResolvedValueOnce({ records: [] })
      .mockResolvedValueOnce({});

    await createUser('test@example.com');

    const calls = mockSession.run.mock.calls;
    expect(calls.length).toBe(2);

    // Test that the first query checks for user existence
    expect(calls[0][0]).toMatch(/MATCH\s*\(u:User/);
    expect(calls[0][1]).toEqual({ userEmail: 'test@example.com' });

    // Test that the second query creates the user
    expect(calls[1][0]).toMatch(/CREATE\s*\(u:User/);
    expect(calls[1][1]).toEqual({ userEmail: 'test@example.com' });

    // Test that the session is closed
    expect(mockSession.close).toHaveBeenCalled();
  });

  // Test that a user is not created if one already exists
  it('should not create a user if one already exists', async () => {
    // Simulate user already existing in the DB
    mockSession.run.mockResolvedValue({ records: [{}] });

    await createUser('test@example.com');

    const calls = mockSession.run.mock.calls;
    expect(calls.length).toBe(1);

    // Test that only the existence check was run
    expect(calls[0][0]).toMatch(/MATCH\s*\(u:User/);
    expect(calls[0][1]).toEqual({ userEmail: 'test@example.com' });

    expect(mockSession.close).toHaveBeenCalled();
  });

  // Test that an error is thrown when the database interaction fails
  it('should throw an error when database interaction fails', async () => {
    // Simulate DB error on existence check
    mockSession.run.mockRejectedValue(new Error('DB error'));

    await expect(createUser('test@example.com')).rejects.toThrow('DB error');
    expect(mockSession.close).toHaveBeenCalled();
  });
});
