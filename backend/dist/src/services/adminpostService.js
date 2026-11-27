"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAdminPost = exports.updatePostStatus = exports.findAdminPosts = exports.getAdminPosts = void 0;
const db_1 = __importDefault(require("../config/db"));
const getCountFilter = (exact, min, max) => {
    const filter = {};
    if (exact !== undefined)
        filter.equals = exact;
    if (min !== undefined)
        filter.gte = min;
    if (max !== undefined)
        filter.lte = max;
    return Object.keys(filter).length ? filter : undefined;
};
const getAdminPosts = async () => {
    return db_1.default.posts.findMany({
        include: { users: { select: { id: true, username: true } } },
        orderBy: { created_at: 'desc' },
    });
};
exports.getAdminPosts = getAdminPosts;
const findAdminPosts = async (filters) => {
    const where = {};
    if (filters.postId)
        where.id = filters.postId;
    if (filters.userId)
        where.user_id = filters.userId;
    if (filters.status)
        where.status = filters.status;
    if (filters.visibility)
        where.visibility = filters.visibility;
    if (filters.keyword) {
        where.OR = [
            { content: { contains: filters.keyword } },
            { post_hashtags: { some: { hashtags: { tag: { contains: filters.keyword } } } } },
        ];
    }
    if (filters.from || filters.to) {
        where.created_at = {
            ...(filters.from ? { gte: filters.from } : {}),
            ...(filters.to ? { lte: filters.to } : {}),
        };
    }
    const likeFilter = getCountFilter(filters.likeCount, filters.likeCountMin, filters.likeCountMax);
    const replyFilter = getCountFilter(filters.replyCount, filters.replyCountMin, filters.replyCountMax);
    const repostFilter = getCountFilter(filters.repostCount, filters.repostCountMin, filters.repostCountMax);
    if (likeFilter)
        where.like_count = likeFilter;
    if (replyFilter)
        where.reply_count = replyFilter;
    if (repostFilter)
        where.repost_count = repostFilter;
    return db_1.default.posts.findMany({
        where,
        include: {
            users: { select: { id: true, username: true, email: true } },
            media: { select: { url: true } },
        },
        orderBy: { created_at: 'desc' },
    });
};
exports.findAdminPosts = findAdminPosts;
const updatePostStatus = async (id, status) => {
    return db_1.default.posts.update({ where: { id }, data: { status } });
};
exports.updatePostStatus = updatePostStatus;
const deleteAdminPost = async (id) => {
    return db_1.default.posts.delete({ where: { id } });
};
exports.deleteAdminPost = deleteAdminPost;
