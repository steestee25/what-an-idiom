// Import necessary modules
const { createUser } = require('../controllers/userController');
const { createUser: mockCreateUser } = require('../services/userService');
const { users } = require('@clerk/clerk-sdk-node');

// Mock the service and external dependency
jest.mock('../services/userService');
jest.mock('@clerk/clerk-sdk-node', () => ({
  users: {
    getUser: jest.fn(),
  },
}));

describe('User Controller', () => {
  const mockReq = {
    auth: { userId: 'test-user-id' },
  };
  const mockRes = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test that 200 OK is returned when user creation succeeds
  it('should respond with status 200 when user creation is successful', async () => {
    // Mock Clerk to return a user's email
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    mockCreateUser.mockResolvedValue();

    // Invoke the controller
    await createUser(mockReq, mockRes);

    // Verify that the response is 200 with "OK" message
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "OK" });
  });

  // Test that 500 error is returned when the service throws an error
  it('should respond with status 500 on service error', async () => {
    // Mock Clerk to return a user's email
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    // Mock the service function to throw an error
    mockCreateUser.mockRejectedValue(new Error('Service error'));

    // Invoke the controller
    await createUser(mockReq, mockRes);

    // Verify that the response is 500 with an error message
    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service error' });
  });
});
