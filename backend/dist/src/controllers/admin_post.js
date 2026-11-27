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
exports.deleteAdminPost = exports.updatePostStatus = exports.findAdminPosts = exports.getAdminPosts = void 0;
const client_1 = require("@prisma/client");
const adminPostService = __importStar(require("../services/adminpostService"));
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
const parseCount = (value, name) => {
    const raw = getQueryValue(value);
    if (!raw)
        return undefined;
    const count = Number(raw);
    if (!Number.isSafeInteger(count) || count < 0) {
        throw new Error(`${name} must be a non-negative integer`);
    }
    return count;
};
const getAdminPosts = async (_req, res) => {
    try {
        const posts = await adminPostService.getAdminPosts();
        return res.status(200).json({ data: posts });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching admin posts', error });
    }
};
exports.getAdminPosts = getAdminPosts;
const findAdminPosts = async (req, res) => {
    let filters;
    try {
        const status = getQueryValue(req.query.status);
        const visibility = getQueryValue(req.query.visibility);
        const from = parseDate(req.query.from, 'from');
        const to = parseDate(req.query.to, 'to');
        const likeCountMin = parseCount(req.query.like_count_min, 'like_count_min');
        const likeCountMax = parseCount(req.query.like_count_max, 'like_count_max');
        const replyCountMin = parseCount(req.query.reply_count_min, 'reply_count_min');
        const replyCountMax = parseCount(req.query.reply_count_max, 'reply_count_max');
        const repostCountMin = parseCount(req.query.repost_count_min, 'repost_count_min');
        const repostCountMax = parseCount(req.query.repost_count_max, 'repost_count_max');
        if (status && !Object.values(client_1.posts_status).includes(status)) {
            return res.status(400).json({ message: 'Invalid post status' });
        }
        if (visibility && !Object.values(client_1.posts_visibility).includes(visibility)) {
            return res.status(400).json({ message: 'Invalid post visibility' });
        }
        if (from && to && from > to) {
            return res.status(400).json({ message: 'from must be earlier than or equal to to' });
        }
        if ((likeCountMin !== undefined && likeCountMax !== undefined && likeCountMin > likeCountMax) ||
            (replyCountMin !== undefined && replyCountMax !== undefined && replyCountMin > replyCountMax) ||
            (repostCountMin !== undefined && repostCountMax !== undefined && repostCountMin > repostCountMax)) {
            return res.status(400).json({ message: 'Each minimum count must be less than or equal to its maximum' });
        }
        filters = {
            postId: getQueryValue(req.query.post_id),
            userId: getQueryValue(req.query.user_id),
            keyword: getQueryValue(req.query.keyword),
            status: status,
            visibility: visibility,
            from,
            to,
            likeCount: parseCount(req.query.like_count, 'like_count'),
            likeCountMin,
            likeCountMax,
            replyCount: parseCount(req.query.reply_count, 'reply_count'),
            replyCountMin,
            replyCountMax,
            repostCount: parseCount(req.query.repost_count, 'repost_count'),
            repostCountMin,
            repostCountMax,
        };
    }
    catch (error) {
        return res.status(400).json({
            message: error instanceof Error ? error.message : 'Invalid search filters',
        });
    }
    try {
        const posts = await adminPostService.findAdminPosts(filters);
        return res.status(200).json({ data: posts });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error searching admin posts', error });
    }
};
exports.findAdminPosts = findAdminPosts;
const updatePostStatus = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        const { status } = req.body;
        if (!id || !Object.values(client_1.posts_status).includes(status)) {
            return res.status(400).json({ message: 'Invalid post status' });
        }
        const post = await adminPostService.updatePostStatus(id, status);
        return res.status(200).json({ message: 'Post status updated', data: post });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error updating post status', error });
    }
};
exports.updatePostStatus = updatePostStatus;
const deleteAdminPost = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        if (!id)
            return res.status(400).json({ message: 'Post id is required' });
        await adminPostService.deleteAdminPost(id);
        return res.status(204).send();
    }
    catch (error) {
        return res.status(500).json({ message: 'Error deleting post', error });
    }
};
exports.deleteAdminPost = deleteAdminPost;
