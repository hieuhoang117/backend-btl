"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const User = {
    create: db_1.default.users.create,
    findUnique: db_1.default.users.findUnique,
    findMany: db_1.default.users.findMany,
    update: db_1.default.users.update,
    getById: async (id) => {
        return await db_1.default.users.findUnique({
            where: { id },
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
                status: true,
            },
        });
    },
    updateAvatar: async (id, avatarUrl, publicId) => {
        return await db_1.default.users.update({
            where: { id },
            data: { avatar_url: avatarUrl, cloudinary_public_id: publicId },
            select: {
                id: true,
                avatar_url: true,
                cloudinary_public_id: true,
            },
        });
    },
    updatePrivacy: async (id, isPrivate) => {
        return await db_1.default.users.update({
            where: { id },
            data: { is_private: isPrivate },
            select: {
                id: true,
                is_private: true,
            },
        });
    },
    updateBio: async (id, bio) => {
        return await db_1.default.users.update({
            where: { id },
            data: { bio },
            select: {
                id: true,
                bio: true,
            },
        });
    },
    findByEmailOrUsername: async (email, username) => {
        const conditions = [];
        if (email)
            conditions.push({ email });
        if (username)
            conditions.push({ username });
        if (conditions.length === 0)
            return [];
        return await db_1.default.users.findMany({
            where: { OR: conditions },
            select: { email: true, username: true },
        });
    },
};
exports.default = User;
