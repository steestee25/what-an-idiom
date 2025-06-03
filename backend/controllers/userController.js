const { users } = require('@clerk/clerk-sdk-node');
const userService = require("../services/userService");

const createUser = async (req, res) => {
    const { userId } = req.auth;
    const user = await users.getUser(userId);
    const userEmail = user.emailAddresses[0].emailAddress;

    try {
        await userService.createUser(userEmail);
        res.status(200).json({ message: "OK" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createUser,
};