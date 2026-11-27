"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unfollowUser = exports.followUser = exports.getFollowingByUserId = exports.getFollowersByUserId = exports.updateBio = exports.updatePrivacy = exports.updateAvatar = exports.updateAvatarUrl = exports.getUserById = exports.loginUser = exports.searchUsersByUsername = exports.getAllUsers = exports.checkExists = exports.changePasswordByEmail = exports.getUserByEmail = exports.createUser = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const followModel_1 = __importDefault(require("../models/followModel"));
const userModel_1 = __importDefault(require("../models/userModel"));
const DEFAULT_AVATAR_URL = 'https://res.cloudinary.com/nn8w7oql/image/upload/v1790862346/default-avatar-icon-of-social-media-user-vector.jpg';
const DEFAULT_AVATAR_PUBLIC_ID = 'default-avatar-icon-of-social-media-user-vector';
const createUser = async (name, email, password, displayName, avatarUrl = DEFAULT_AVATAR_URL, avatarPublicId) => {
    const hashedPassword = await bcrypt_1.default.hash(password, 10);
    return await userModel_1.default.create({
        data: {
            username: name,
            display_name: displayName || name,
            email,
            password_hash: hashedPassword,
            avatar_url: avatarUrl,
            cloudinary_public_id: avatarPublicId ?? (avatarUrl === DEFAULT_AVATAR_URL ? DEFAULT_AVATAR_PUBLIC_ID : null),
        },
        select: {
            id: true,
            username: true,
            display_name: true,
            email: true,
            avatar_url: true,
            cloudinary_public_id: true,
            bio: true,
            is_private: true,
            is_verified: true,
            created_at: true,
        },
    });
};
exports.createUser = createUser;
const getUserByEmail = async (email) => {
    return await userModel_1.default.findUnique({
        where: { email },
    });
};
exports.getUserByEmail = getUserByEmail;
const changePasswordByEmail = async (email, newPassword) => {
    const password_hash = await bcrypt_1.default.hash(newPassword, 10);
    return userModel_1.default.update({
        where: { email: email.trim().toLowerCase() },
        data: { password_hash },
        select: { id: true },
    });
};
exports.changePasswordByEmail = changePasswordByEmail;
const checkExists = async (email, username) => {
    const cleanEmail = email?.trim().toLowerCase();
    const cleanUsername = username?.trim();
    const matchedUsers = await userModel_1.default.findByEmailOrUsername(cleanEmail, cleanUsername);
    const emailExists = cleanEmail
        ? matchedUsers.some(u => u.email.toLowerCase() === cleanEmail)
        : false;
    const usernameExists = cleanUsername
        ? matchedUsers.some(u => u.username.toLowerCase() === cleanUsername.toLowerCase())
        : false;
    return { exists: emailExists || usernameExists, emailExists, usernameExists };
};
exports.checkExists = checkExists;
const getAllUsers = async () => {
    return await userModel_1.default.findMany({
        select: {
            id: true,
            username: true,
            display_name: true,
            email: true,
            avatar_url: true,
            bio: true,
            is_private: true,
            is_verified: true,
            created_at: true,
            updated_at: true,
        },
    });
};
exports.getAllUsers = getAllUsers;
const searchUsersByUsername = async (username, userId) => {
    return await userModel_1.default.findMany({
        where: {
            username: { contains: username },
            status: 'active',
            id: { not: userId },
        },
        select: {
            id: true,
            username: true,
            display_name: true,
            avatar_url: true,
            bio: true,
            is_verified: true,
        },
        orderBy: { username: 'asc' },
        take: 20,
    });
};
exports.searchUsersByUsername = searchUsersByUsername;
const loginUser = async (email, password) => {
    const user = await (0, exports.getUserByEmail)(email);
    if (!user) {
        throw new Error('Người dùng không tồn tại');
    }
    const isMatch = await bcrypt_1.default.compare(password, user.password_hash);
    if (!isMatch) {
        throw new Error('Mật khẩu không đúng');
    }
    return user;
};
exports.loginUser = loginUser;
const getUserById = async (id) => {
    return await userModel_1.default.getById(id);
};
exports.getUserById = getUserById;
const updateAvatarUrl = async (userId, avatarUrl, avartarpublicID) => {
    return await userModel_1.default.updateAvatar(userId, avatarUrl, avartarpublicID);
};
exports.updateAvatarUrl = updateAvatarUrl;
const updateAvatar = async (userId, avatarUrl, publicId) => {
    return await userModel_1.default.updateAvatar(userId, avatarUrl, publicId);
};
exports.updateAvatar = updateAvatar;
const updatePrivacy = async (userId, isPrivate) => {
    return await userModel_1.default.updatePrivacy(userId, isPrivate);
};
exports.updatePrivacy = updatePrivacy;
const updateBio = async (userId, bio) => {
    return await userModel_1.default.updateBio(userId, bio);
};
exports.updateBio = updateBio;
const getFollowersByUserId = async (userId) => {
    const follows = await followModel_1.default.findMany({
        where: { following_id: userId, status: 'accepted' },
        select: {
            users_follows_follower_idTousers: {
                select: {
                    id: true,
                    username: true,
                    display_name: true,
                    avatar_url: true,
                    bio: true,
                    is_verified: true,
                },
            },
        },
        orderBy: { created_at: 'desc' },
    });
    return follows.map((follow) => follow.users_follows_follower_idTousers);
};
exports.getFollowersByUserId = getFollowersByUserId;
const getFollowingByUserId = async (userId) => {
    const follows = await followModel_1.default.findMany({
        where: { follower_id: userId, status: 'accepted' },
        select: {
            users_follows_following_idTousers: {
                select: {
                    id: true,
                    username: true,
                    display_name: true,
                    avatar_url: true,
                    bio: true,
                    is_verified: true,
                },
            },
        },
        orderBy: { created_at: 'desc' },
    });
    return follows.map((follow) => follow.users_follows_following_idTousers);
};
exports.getFollowingByUserId = getFollowingByUserId;
const followUser = async (followerId, followingId) => {
    const targetUser = await userModel_1.default.findUnique({
        where: { id: followingId },
        select: { id: true, is_private: true, status: true },
    });
    if (!targetUser || targetUser.status !== 'active') {
        return null;
    }
    const existingFollow = await followModel_1.default.findUnique({
        where: {
            follower_id_following_id: {
                follower_id: followerId,
                following_id: followingId,
            },
        },
    });
    if (existingFollow) {
        return { alreadyExists: true, follow: existingFollow };
    }
    const follow = await followModel_1.default.create({
        data: {
            follower_id: followerId,
            following_id: followingId,
            status: targetUser.is_private === 1 ? 'pending' : 'accepted',
        },
        select: {
            id: true,
            follower_id: true,
            following_id: true,
            status: true,
            created_at: true,
        },
    });
    return { alreadyExists: false, follow };
};
exports.followUser = followUser;
const unfollowUser = async (followerId, followingId) => {
    return followModel_1.default.deleteMany({
        where: { follower_id: followerId, following_id: followingId },
    });
};
exports.unfollowUser = unfollowUser;
