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
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAdminUser = exports.updateUserRole = exports.updateUserStatus = exports.getAdminUserById = exports.findAdminUsers = exports.getAdminUsers = void 0;
const client_1 = require("@prisma/client");
const adminUserService = __importStar(require("../services/adminuserService"));
const getParam = (value) => Array.isArray(value) ? value[0] : value;
const getQueryValue = (value) => typeof value === 'string' && value.trim() ? value.trim() : undefined;
const parseDate = (value, name) => {
    const raw = getQueryValue(value);
    if (!raw)
        return undefined;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
        throw new Error(`${name} must be a valid date`);
    }
    return date;
};
const parseBooleanFlag = (value, name) => {
    const raw = getQueryValue(value);
    if (raw === undefined)
        return undefined;
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || (parsed !== 0 && parsed !== 1)) {
        throw new Error(`${name} must be 0 or 1`);
    }
    return parsed;
};
const getAdminUsers = async (_req, res) => {
    try {
        const users = await adminUserService.getAdminUsers();
        return res.status(200).json({ data: users });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching admin users', error });
    }
};
exports.getAdminUsers = getAdminUsers;
const findAdminUsers = async (req, res) => {
    try {
        const role = getQueryValue(req.query.role);
        const status = getQueryValue(req.query.status);
        const isPrivate = parseBooleanFlag(req.query.is_private, 'is_private');
        const isVerified = parseBooleanFlag(req.query.is_verified, 'is_verified');
        const from = parseDate(req.query.from, 'from');
        const to = parseDate(req.query.to, 'to');
        if (role && !Object.values(client_1.users_role).includes(role)) {
            return res.status(400).json({ message: 'Invalid user role' });
        }
        if (status && !Object.values(client_1.users_status).includes(status)) {
            return res.status(400).json({ message: 'Invalid user status' });
        }
        if (from && to && from > to) {
            return res.status(400).json({ message: 'from must be earlier than or equal to to' });
        }
        const users = await adminUserService.findAdminUsers({
            userId: getQueryValue(req.query.user_id),
            username: getQueryValue(req.query.username),
            email: getQueryValue(req.query.email),
            displayName: getQueryValue(req.query.display_name),
            keyword: getQueryValue(req.query.keyword),
            role: role,
            status: status,
            isPrivate,
            isVerified,
            from,
            to,
        });
        return res.status(200).json({ data: users });
    }
    catch (error) {
        return res.status(400).json({
            message: error instanceof Error ? error.message : 'Invalid search filters',
        });
    }
};
exports.findAdminUsers = findAdminUsers;
const getAdminUserById = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        if (!id)
            return res.status(400).json({ message: 'User id is required' });
        const user = await adminUserService.getAdminUserById(id);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        return res.status(200).json({ data: user });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching admin user', error });
    }
};
exports.getAdminUserById = getAdminUserById;
const updateUserStatus = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        const { status } = req.body;
        if (!id || !Object.values(client_1.users_status).includes(status)) {
            return res.status(400).json({ message: 'Invalid user status' });
        }
        const user = await adminUserService.updateUserStatus(id, status);
        return res.status(200).json({ message: 'User status updated', data: user });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error updating user status', error });
    }
};
exports.updateUserStatus = updateUserStatus;
const updateUserRole = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        const { role } = req.body;
        if (!id || !Object.values(client_1.users_role).includes(role)) {
            return res.status(400).json({ message: 'Invalid user role' });
        }
        const user = await adminUserService.updateUserRole(id, role);
        return res.status(200).json({ message: 'User role updated', data: user });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error updating user role', error });
    }
};
exports.updateUserRole = updateUserRole;
const deleteAdminUser = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        if (!id)
            return res.status(400).json({ message: 'User id is required' });
        await adminUserService.deleteAdminUser(id);
        return res.status(204).send();
    }
    catch (error) {
        return res.status(500).json({ message: 'Error deleting user', error });
    }
};
exports.deleteAdminUser = deleteAdminUser;
