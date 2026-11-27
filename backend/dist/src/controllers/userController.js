"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = exports.unfollowUser = exports.followUser = exports.getFollowingByUserId = exports.getFollowersByUserId = exports.updateUserBio = exports.updateUserPrivacy = exports.updateUserAvatar = exports.getUserById = exports.searchUsers = exports.getUsers = exports.registerUser = exports.checkUserExists = exports.resetPassword = exports.verifyOtp = exports.sendOtp = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const notificationService = __importStar(require("../services/notificationService"));
const otpService = __importStar(require("../services/otpService"));
const userService = __importStar(require("../services/userService"));
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sendOtp = async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    if (!email || !EMAIL_PATTERN.test(email)) {
        return res.status(400).json({ message: 'A valid email is required' });
    }
    try {
        await otpService.sendOtp(email);
        return res.status(200).json({ message: 'OTP sent successfully' });
    }
    catch (error) {
        if (typeof error === 'object' && error !== null && 'retryAfterSeconds' in error) {
            return res.status(429).json({
                message: error instanceof Error ? error.message : 'Please wait before requesting another OTP',
                retryAfterSeconds: error.retryAfterSeconds,
            });
        }
        console.error('Failed to send OTP:', error instanceof Error ? error.message : 'Unknown error');
        return res.status(502).json({ message: 'Unable to send OTP email' });
    }
};
exports.sendOtp = sendOtp;
const verifyOtp = (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const code = typeof req.body.code === 'string' ? req.body.code.trim() : '';
    const purpose = req.body.purpose;
    if (!email || !EMAIL_PATTERN.test(email) || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: 'A valid email and 6-digit code are required' });
    }
    if (purpose !== undefined && purpose !== 'password-reset') {
        return res.status(400).json({ message: 'Invalid verification purpose' });
    }
    if (!otpService.verifyOtp(email, code, purpose !== 'password-reset')) {
        return res.status(400).json({ message: 'OTP is invalid or expired' });
    }
    return res.status(200).json({ message: purpose === 'password-reset' ? 'Reset code verified' : 'Email verified successfully' });
};
exports.verifyOtp = verifyOtp;
const resetPassword = async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!email || !EMAIL_PATTERN.test(email) || !/^\d{6}$/.test(code)) {
        return res.status(400).json({ message: 'A valid email and 6-digit code are required' });
    }
    if (newPassword.length < 8 || newPassword.length > 13) {
        return res.status(400).json({ message: 'Password must be 8 to 13 characters long' });
    }
    if (!otpService.verifyOtp(email, code)) {
        return res.status(400).json({ message: 'Reset code is invalid or expired' });
    }
    try {
        await userService.changePasswordByEmail(email, newPassword);
        return res.status(200).json({ message: 'Password reset successfully' });
    }
    catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
            return res.status(400).json({ message: 'Reset code is invalid or expired' });
        }
        return res.status(500).json({ message: 'Failed to reset password', error });
    }
};
exports.resetPassword = resetPassword;
const checkUserExists = async (req, res) => {
    try {
        const email = typeof req.query.email === 'string' ? req.query.email.trim() : undefined;
        const username = typeof req.query.username === 'string' ? req.query.username.trim() : undefined;
        if (!email && !username) {
            return res.status(400).json({ message: 'Email or username is required' });
        }
        const result = await userService.checkExists(email, username);
        return res.status(200).json({ data: result });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error checking user existence', error });
    }
};
exports.checkUserExists = checkUserExists;
const registerUser = async (req, res) => {
    try {
        const { name, email, password, display_name, avatar_url, public_id } = req.body;
        if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                message: 'name, email and password are required',
            });
        }
        const cleanName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        if (!cleanName || !EMAIL_PATTERN.test(normalizedEmail)) {
            return res.status(400).json({ message: 'A valid username and email are required' });
        }
        if (password.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters long' });
        }
        const user = await userService.createUser(cleanName, normalizedEmail, password, typeof display_name === 'string' ? display_name.trim() : undefined, typeof avatar_url === 'string' && avatar_url.trim() ? avatar_url.trim() : undefined, typeof public_id === 'string' && public_id.trim() ? public_id.trim() : undefined);
        res.status(201).json({ message: 'User created', data: user });
    }
    catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
            return res.status(409).json({ message: 'Username or email already exists' });
        }
        res.status(500).json({ message: 'Error creating user', error });
    }
};
exports.registerUser = registerUser;
const getUsers = async (req, res) => {
    try {
        const users = await userService.getAllUsers();
        res.status(200).json({ data: users });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching users', error });
    }
};
exports.getUsers = getUsers;
const searchUsers = async (req, res) => {
    try {
        const username = typeof req.query.username === 'string' ? req.query.username.trim() : '';
        if (!username) {
            return res.status(400).json({ message: 'Username is required' });
        }
        const users = await userService.searchUsersByUsername(username, req.user.id);
        res.status(200).json({ data: users });
    }
    catch (error) {
        res.status(500).json({ message: 'Error searching users', error });
    }
};
exports.searchUsers = searchUsers;
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = Array.isArray(id) ? id[0] : id;
        const user = await userService.getUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const requesterId = req.user.id;
        if (requesterId === userId) {
            return res.status(200).json({ data: user });
        }
        const { email: _email, ...publicProfile } = user;
        return res.status(200).json({ data: publicProfile });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching user', error });
    }
};
exports.getUserById = getUserById;
const updateUserAvatar = async (req, res) => {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const requesterId = req.user?.id;
    const avatarUrl = typeof req.body?.avatar_url === 'string' ? req.body.avatar_url.trim() : '';
    const publicId = typeof req.body?.public_id === 'string' ? req.body.public_id.trim() : '';
    if (!requesterId) {
        return res.status(401).json({ message: 'Authentication is required' });
    }
    if (requesterId !== userId) {
        return res.status(403).json({ message: 'You can only update your own avatar' });
    }
    if (!avatarUrl) {
        return res.status(400).json({ message: 'avatar_url is required' });
    }
    if (!publicId) {
        return res.status(400).json({ message: 'public_id is required' });
    }
    try {
        const parsedUrl = new URL(avatarUrl);
        if (parsedUrl.protocol !== 'https:') {
            return res.status(400).json({ message: 'avatar_url must use HTTPS' });
        }
        const user = await userService.updateAvatar(userId, avatarUrl, publicId);
        return res.status(200).json({
            message: 'Avatar updated successfully',
            data: {
                id: user.id,
                avatar_url: user.avatar_url,
                public_id: user.cloudinary_public_id,
            },
        });
    }
    catch (error) {
        if (error instanceof TypeError) {
            return res.status(400).json({ message: 'avatar_url must be a valid URL' });
        }
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Failed to update avatar', error });
    }
};
exports.updateUserAvatar = updateUserAvatar;
const updateUserPrivacy = async (req, res) => {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const requesterId = req.user?.id;
    const requestedValue = req.body?.is_private;
    if (!requesterId) {
        return res.status(401).json({ message: 'Authentication is required' });
    }
    if (requesterId !== userId) {
        return res.status(403).json({ message: 'You can only update your own privacy setting' });
    }
    if (requestedValue !== 0 && requestedValue !== 1) {
        return res.status(400).json({ message: 'is_private must be 0 or 1' });
    }
    try {
        const user = await userService.updatePrivacy(userId, requestedValue);
        return res.status(200).json({
            message: 'Account privacy updated successfully',
            data: user,
        });
    }
    catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Failed to update account privacy', error });
    }
};
exports.updateUserPrivacy = updateUserPrivacy;
const updateUserBio = async (req, res) => {
    const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const requesterId = req.user?.id;
    const requestedBio = req.body?.bio;
    if (!requesterId) {
        return res.status(401).json({ message: 'Authentication is required' });
    }
    if (requesterId !== userId) {
        return res.status(403).json({ message: 'You can only update your own bio' });
    }
    if (typeof requestedBio !== 'string') {
        return res.status(400).json({ message: 'bio must be a string' });
    }
    const normalizedBio = requestedBio.trim();
    if (normalizedBio.length > 160) {
        return res.status(400).json({ message: 'bio must not exceed 160 characters' });
    }
    try {
        const user = await userService.updateBio(userId, normalizedBio || null);
        return res.status(200).json({ message: 'Bio updated successfully', data: user });
    }
    catch (error) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025') {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.status(500).json({ message: 'Failed to update bio', error });
    }
};
exports.updateUserBio = updateUserBio;
const getFollowersByUserId = async (req, res) => {
    try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const user = await userService.getUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const followers = await userService.getFollowersByUserId(userId);
        res.status(200).json({ data: followers });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching followers', error });
    }
};
exports.getFollowersByUserId = getFollowersByUserId;
const getFollowingByUserId = async (req, res) => {
    try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const user = await userService.getUserById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const following = await userService.getFollowingByUserId(userId);
        res.status(200).json({ data: following });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching following', error });
    }
};
exports.getFollowingByUserId = getFollowingByUserId;
const followUser = async (req, res) => {
    try {
        const followingId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const followerId = req.user.id;
        if (followerId === followingId) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }
        const result = await userService.followUser(followerId, followingId);
        if (!result) {
            return res.status(404).json({ message: 'User not found or unavailable' });
        }
        if (result.alreadyExists) {
            return res.status(409).json({ message: 'Follow relationship already exists', data: result.follow });
        }
        if (result.follow.status === 'accepted') {
            await notificationService.createActivityNotification({
                user_id: followingId,
                actor_id: followerId,
                type: 'follow',
            });
        }
        const message = result.follow.status === 'pending'
            ? 'Follow request sent'
            : 'Followed successfully';
        return res.status(201).json({ message, data: result.follow });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error following user', error });
    }
};
exports.followUser = followUser;
const unfollowUser = async (req, res) => {
    try {
        const followingId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const followerId = req.user.id;
        if (followerId === followingId) {
            return res.status(400).json({ message: 'You cannot unfollow yourself' });
        }
        const user = await userService.getUserById(followingId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        const result = await userService.unfollowUser(followerId, followingId);
        if (result.count === 0) {
            return res.status(404).json({ message: 'Follow relationship not found' });
        }
        return res.status(200).json({ message: 'Unfollowed successfully' });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error unfollowing user', error });
    }
};
exports.unfollowUser = unfollowUser;
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Email:', email);
        const user = await userService.loginUser(email, password);
        const { password_hash: _passwordHash, ...userInfo } = user;
        // Tạo token ngay tại đây, sau khi đã có "user" và trong phạm vi có "res"
        const token = jsonwebtoken_1.default.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
        res.status(200).json({
            message: 'Login successful',
            data: { ...userInfo, token },
        });
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định';
        res.status(401).json({ message: 'Login failed', error: message });
    }
};
exports.loginUser = loginUser;
