"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = exports.verifyToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
};
exports.verifyToken = verifyToken;
const requireAdmin = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ message: 'Authentication is required' });
        }
        const user = await db_1.default.users.findUnique({
            where: { id: userId },
            select: { role: true, status: true },
        });
        if (!user || user.status !== 'active') {
            return res.status(403).json({ message: 'Active admin account is required' });
        }
        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'Admin access is required' });
        }
        return next();
    }
    catch {
        return res.status(500).json({ message: 'Failed to verify admin access' });
    }
};
exports.requireAdmin = requireAdmin;
