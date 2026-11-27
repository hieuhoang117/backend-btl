"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markNotificationAsRead = exports.getNotificationsByUserId = exports.createActivityNotification = exports.createNotification = exports.notificationTypes = void 0;
const notificationModel_1 = __importDefault(require("../models/notificationModel"));
exports.notificationTypes = ['like', 'reply', 'follow', 'mention', 'repost', 'warning'];
const createNotification = async (data) => {
    return notificationModel_1.default.create({
        data: {
            user_id: data.user_id,
            actor_id: data.actor_id,
            type: data.type,
            post_id: data.post_id,
        },
        select: {
            id: true,
            user_id: true,
            actor_id: true,
            type: true,
            post_id: true,
            is_read: true,
            created_at: true,
        },
    });
};
exports.createNotification = createNotification;
const createActivityNotification = async (data) => {
    if (data.user_id === data.actor_id)
        return;
    try {
        await (0, exports.createNotification)(data);
    }
    catch (error) {
        console.error('Failed to create activity notification:', error);
    }
};
exports.createActivityNotification = createActivityNotification;
const getNotificationsByUserId = async (userId, limit) => {
    return notificationModel_1.default.findMany({
        where: { user_id: userId },
        select: {
            id: true,
            type: true,
            post_id: true,
            is_read: true,
            created_at: true,
            users_notifications_actor_idTousers: {
                select: {
                    id: true,
                    username: true,
                    display_name: true,
                    avatar_url: true,
                },
            },
            posts: {
                select: {
                    id: true,
                    user_id: true,
                    content: true,
                },
            },
        },
        orderBy: { created_at: 'desc' },
        take: limit,
    });
};
exports.getNotificationsByUserId = getNotificationsByUserId;
const markNotificationAsRead = async (notificationId, userId) => {
    return notificationModel_1.default.updateMany({
        where: { id: notificationId, user_id: userId },
        data: { is_read: 1 },
    });
};
exports.markNotificationAsRead = markNotificationAsRead;
