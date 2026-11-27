"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Post = {
    createPost: async (params) => {
        const { user_id, content, visibility } = params;
        const post = await db_1.default.posts.create({
            data: {
                user_id,
                content,
                visibility,
                status: 'active',
            },
            select: {
                id: true,
                user_id: true,
                parent_post_id: true,
                content: true,
                visibility: true,
                status: true,
                created_at: true,
            },
        });
        return post;
    },
    getPostOwner: async (post_id) => {
        return await db_1.default.posts.findUnique({
            where: { id: post_id },
            select: { user_id: true },
        });
    },
    createPostImage: async (post_id, url) => {
        return await db_1.default.media.create({
            data: {
                post_id,
                type: 'image',
                url,
            },
            select: {
                id: true,
                post_id: true,
                type: true,
                url: true,
                created_at: true,
            },
        });
    },
    getbyId: async (id) => {
        return await db_1.default.posts.findFirst({
            where: { id },
            select: {
                id: true,
                user_id: true,
                content: true,
                visibility: true,
                created_at: true,
                updated_at: true,
            },
        });
    },
    getallpost: async (userId) => {
        return await db_1.default.posts.findMany({
            where: {
                parent_post_id: null,
                status: 'active',
                visibility: 'public',
                user_id: { not: userId },
            },
            select: {
                id: true,
                user_id: true,
                content: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: { created_at: 'desc' },
        });
    },
    searchPosts: async (keyword) => {
        return await db_1.default.posts.findMany({
            where: {
                parent_post_id: null,
                status: 'active',
                visibility: 'public',
                OR: [
                    { content: { contains: keyword } },
                    { post_hashtags: { some: { hashtags: { tag: { contains: keyword } } } } },
                ],
            },
            select: {
                id: true,
                user_id: true,
                content: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: { created_at: 'desc' },
            take: 20,
        });
    },
    getpostbyuserid: async (user_id) => {
        return await db_1.default.posts.findMany({
            where: {
                user_id,
                parent_post_id: null,
                status: 'active',
                visibility: 'public',
            },
            select: {
                id: true,
                user_id: true,
                content: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: { created_at: 'desc' },
        });
    },
    getRepliesByUserId: async (user_id) => {
        return await db_1.default.posts.findMany({
            where: {
                user_id,
                parent_post_id: { not: null },
                status: 'active',
            },
            select: {
                id: true,
                user_id: true,
                parent_post_id: true,
                content: true,
                created_at: true,
            },
            orderBy: { created_at: 'desc' },
        });
    },
    getLikedPostsByUserId: async (user_id) => {
        const likes = await db_1.default.likes.findMany({
            where: {
                user_id,
                posts: { is: { parent_post_id: null, status: 'active' } },
            },
            select: {
                posts: {
                    select: {
                        id: true,
                        user_id: true,
                        content: true,
                        created_at: true,
                    },
                },
            },
            orderBy: { created_at: 'desc' },
        });
        return likes.map((like) => like.posts);
    },
    getpictrbypost: async (post_id) => {
        return await db_1.default.media.findMany({
            where: { post_id },
            select: {
                url: true,
            }
        });
    },
    updateStatus: async (id, status) => {
        return await db_1.default.posts.update({
            where: { id },
            data: { status },
        });
    },
    updateVisibility: async (id, visibility) => {
        return await db_1.default.posts.update({
            where: { id },
            data: { visibility },
            select: {
                id: true,
                user_id: true,
                visibility: true,
            },
        });
    },
    createComment: async (params) => {
        const { user_id, parent_post_id, content } = params;
        return await db_1.default.$transaction(async (tx) => {
            const comment = await tx.posts.create({
                data: {
                    user_id,
                    parent_post_id,
                    content,
                    visibility: 'public',
                },
                select: {
                    id: true,
                    user_id: true,
                    parent_post_id: true,
                    content: true,
                    status: true,
                    created_at: true,
                    reply_count: true,
                    repost_count: true,
                },
            });
            await tx.posts.update({
                where: { id: parent_post_id },
                data: { reply_count: { increment: 1 } },
            });
            return comment;
        });
    },
    // Lấy danh sách comment của 1 bài viết, kèm thông tin người viết
    getCommentsByPostId: async (post_id) => {
        const comments = await db_1.default.posts.findMany({
            where: {
                parent_post_id: post_id,
                status: 'active',
            },
            select: {
                id: true,
                user_id: true,
                content: true,
                like_count: true,
                reply_count: true,
                created_at: true,
                _count: {
                    select: { reposts: true },
                },
                users: {
                    select: {
                        username: true,
                        display_name: true,
                        avatar_url: true,
                    },
                },
            },
            orderBy: { created_at: 'asc' },
        });
        return comments.map(({ _count, ...comment }) => ({
            ...comment,
            repost_count: _count.reposts,
        }));
    },
    delete: async (id) => {
        return await db_1.default.posts.delete({ where: { id } });
    },
};
exports.default = Post;
