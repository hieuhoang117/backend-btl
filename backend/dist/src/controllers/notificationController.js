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
exports.markNotificationAsRead = exports.getNotificationsByUserId = exports.createNotification = void 0;
const notificationService = __importStar(require("../services/notificationService"));
const postService = __importStar(require("../services/postService"));
const userService = __importStar(require("../services/userService"));
const createNotification = async (req, res) => {
    try {
        const body = req.body ?? {};
        const userId = typeof body.user_id === 'string' ? body.user_id.trim() : '';
        const type = body.type;
        const postId = body.post_id;
        if (!userId || typeof type !== 'string' || !notificationService.notificationTypes.includes(type)) {
            return res.status(400).json({ message: 'user_id and a valid type are required' });
        }
        if (postId !== undefined && postId !== null && (typeof postId !== 'string' || !postId.trim())) {
            return res.status(400).json({ message: 'post_id must be a non-empty string' });
        }
        const recipient = await userService.getUserById(userId);
        if (!recipient) {
            return res.status(404).json({ message: 'Notification recipient not found' });
        }
        const normalizedPostId = typeof postId === 'string' ? postId.trim() : undefined;
        if (normalizedPostId && !(await postService.getPostById(normalizedPostId))) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const notification = await notificationService.createNotification({
            user_id: userId,
            actor_id: req.user.id,
            type: type,
            post_id: normalizedPostId,
        });
        return res.status(201).json({ data: notification });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error creating notification', error });
    }
};
exports.createNotification = createNotification;
const getNotificationsByUserId = async (req, res) => {
    try {
        const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
        const authenticatedUserId = req.user.id;
        if (userId !== authenticatedUserId) {
            return res.status(403).json({ message: 'You can only view your own notifications' });
        }
        const requestedLimit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 50;
        const limit = Number.isInteger(requestedLimit)
            ? Math.min(Math.max(requestedLimit, 1), 100)
            : 50;
        const notifications = await notificationService.getNotificationsByUserId(userId, limit);
        return res.status(200).json({ data: notifications });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching notifications', error });
    }
};
exports.getNotificationsByUserId = getNotificationsByUserId;
const markNotificationAsRead = async (req, res) => {
    try {
        const notificationId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        if (!notificationId) {
            return res.status(400).json({ message: 'Notification id is required' });
        }
        const userId = req.user.id;
        const result = await notificationService.markNotificationAsRead(notificationId, userId);
        if (result.count === 0) {
            return res.status(404).json({ message: 'Notification not found' });
        }
        return res.status(200).json({
            message: 'Notification marked as read',
            data: { id: notificationId, is_read: 1 },
        });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error marking notification as read', error });
    }
};
exports.markNotificationAsRead = markNotificationAsRead;
