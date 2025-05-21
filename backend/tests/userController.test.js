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

  it('should respond with status 200 when user creation is successful', async () => {
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    mockCreateUser.mockResolvedValue();

    await createUser(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "OK" });
  });

  it('should respond with status 500 on service error', async () => {
    users.getUser.mockResolvedValue({ emailAddresses: [{ emailAddress: 'test@example.com' }] });
    mockCreateUser.mockRejectedValue(new Error('Service error'));

    await createUser(mockReq, mockRes);

    expect(mockRes.status).toHaveBeenCalledWith(500);
    expect(mockRes.json).toHaveBeenCalledWith({ error: 'Service error' });
  });
});
