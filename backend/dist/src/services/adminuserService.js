"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAdminUser = exports.updateUserRole = exports.updateUserStatus = exports.getAdminUserById = exports.findAdminUsers = exports.getAdminUsers = void 0;
const db_1 = __importDefault(require("../config/db"));
const getAdminUsers = async () => {
    return db_1.default.users.findMany({
        select: {
            id: true,
            username: true,
            display_name: true,
            email: true,
            role: true,
            status: true,
            avatar_url: true,
            is_verified: true,
            created_at: true,
            updated_at: true,
        },
        orderBy: { created_at: 'desc' },
    });
};
exports.getAdminUsers = getAdminUsers;
const findAdminUsers = async (filters) => {
    const where = {};
    if (filters.userId)
        where.id = filters.userId;
    if (filters.username)
        where.username = filters.username;
    if (filters.email)
        where.email = filters.email;
    if (filters.displayName)
        where.display_name = filters.displayName;
    if (filters.role)
        where.role = filters.role;
    if (filters.status)
        where.status = filters.status;
    if (filters.isPrivate !== undefined)
        where.is_private = filters.isPrivate;
    if (filters.isVerified !== undefined)
        where.is_verified = filters.isVerified;
    if (filters.keyword) {
        where.OR = [
            { username: { contains: filters.keyword } },
            { display_name: { contains: filters.keyword } },
            { email: { contains: filters.keyword } },
        ];
    }
    if (filters.from || filters.to) {
        where.created_at = {
            ...(filters.from ? { gte: filters.from } : {}),
            ...(filters.to ? { lte: filters.to } : {}),
        };
    }
    return db_1.default.users.findMany({
        where,
        select: {
            id: true,
            username: true,
            display_name: true,
            email: true,
            role: true,
            status: true,
            avatar_url: true,
            bio: true,
            is_private: true,
            is_verified: true,
            created_at: true,
            updated_at: true,
        },
        orderBy: { created_at: 'desc' },
    });
};
exports.findAdminUsers = findAdminUsers;
const getAdminUserById = async (id) => {
    return db_1.default.users.findUnique({
        where: { id },
        select: {
            id: true,
            username: true,
            display_name: true,
            email: true,
            role: true,
            status: true,
            avatar_url: true,
            bio: true,
            is_private: true,
            is_verified: true,
            created_at: true,
            updated_at: true,
        },
    });
};
exports.getAdminUserById = getAdminUserById;
const updateUserStatus = async (id, status) => {
    return db_1.default.users.update({
        where: { id },
        data: { status },
    });
};
exports.updateUserStatus = updateUserStatus;
const updateUserRole = async (id, role) => {
    return db_1.default.users.update({
        where: { id },
        data: { role },
    });
};
exports.updateUserRole = updateUserRole;
const deleteAdminUser = async (id) => {
    return db_1.default.users.delete({ where: { id } });
};
exports.deleteAdminUser = deleteAdminUser;
