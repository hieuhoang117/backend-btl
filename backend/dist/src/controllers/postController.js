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
exports.getlikebypost = exports.getCommentsByPost = exports.getpicbypost = exports.searchPosts = exports.getAllposts = exports.getMyLikedPosts = exports.getMyReplies = exports.getpostbyuserid = exports.deleteLike = exports.createPost = exports.createComment = exports.createLike = exports.removePost = exports.updatePostVisibility = exports.getPostById = exports.addPostImage = void 0;
const notificationService = __importStar(require("../services/notificationService"));
const like = __importStar(require("../services/postService"));
const post = __importStar(require("../services/postService"));
const uploadService_1 = require("../services/uploadService");
const userService = __importStar(require("../services/userService"));
const addPostImage = async (req, res) => {
    const { post_id } = req.params;
    const postId = Array.isArray(post_id) ? post_id[0] : post_id;
    const userId = req.user.id;
    if (!req.file) {
        return res.status(400).json({ message: 'Image file is required in the image field' });
    }
    if (!req.file.mimetype.startsWith('image/')) {
        return res.status(400).json({ message: 'Only image files are allowed' });
    }
    try {
        const postOwner = await post.getPostOwner(postId);
        if (!postOwner) {
            return res.status(404).json({ message: 'Post not found' });
        }
        if (postOwner.user_id !== userId) {
            return res.status(403).json({ message: 'Only the post owner can add images' });
        }
        const uploadedImage = await (0, uploadService_1.uploadImageToCloudinary)(req.file.buffer, 'posts');
        try {
            const media = await post.createPostImage(postId, uploadedImage.secure_url);
            return res.status(201).json({ message: 'Post image added successfully', data: media });
        }
        catch (error) {
            await (0, uploadService_1.deleteImageFromCloudinary)(uploadedImage.public_id).catch(() => undefined);
            throw error;
        }
    }
    catch (error) {
        return res.status(500).json({ message: 'Failed to add post image', error });
    }
};
exports.addPostImage = addPostImage;
const getPostById = async (req, res) => {
    try {
        const { id } = req.params;
        const postId = Array.isArray(id) ? id[0] : id;
        const postData = await post.getPostById(postId);
        if (!postData) {
            return res.status(404).json({ message: 'Post not found' });
        }
        res.status(200).json({ data: postData });
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching post', error });
    }
};
exports.getPostById = getPostById;
const updatePostVisibility = async (req, res) => {
    try {
        const { post_id } = req.params;
        const postId = Array.isArray(post_id) ? post_id[0] : post_id;
        const { visibility } = req.body;
        const allowedVisibilities = ['public', 'followers', 'private'];
        if (!postId || !allowedVisibilities.includes(visibility ?? '')) {
            return res.status(400).json({ message: 'Valid post_id and visibility are required' });
        }
        const postData = await post.getPostById(postId);
        if (!postData) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const userId = req.user.id;
        if (postData.user_id !== userId) {
            return res.status(403).json({ message: 'Only the post owner can update visibility' });
        }
        const updatedPost = await post.updatePostVisibility(postId, visibility);
        return res.status(200).json({ message: 'Post visibility updated', data: updatedPost });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error updating post visibility', error });
    }
};
exports.updatePostVisibility = updatePostVisibility;
const removePost = async (req, res) => {
    try {
        const { post_id } = req.params;
        const postId = Array.isArray(post_id) ? post_id[0] : post_id;
        if (!postId) {
            return res.status(400).json({ message: 'Post id is required' });
        }
        const postData = await post.getPostById(postId);
        if (!postData) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const userId = req.user.id;
        if (postData.user_id !== userId) {
            return res.status(403).json({ message: 'Only the post owner can remove this post' });
        }
        const updatedPost = await post.updatePostStatus(postId, 'removed');
        return res.status(200).json({ message: 'Post marked as removed', data: updatedPost });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error removing post', error });
    }
};
exports.removePost = removePost;
const createLike = async (req, res) => {
    try {
        const { post_id } = req.params;
        const user_id = req.user.id; // lấy từ token
        const postid = Array.isArray(post_id) ? post_id[0] : post_id;
        if (!postid) {
            return res.status(400).json({ message: 'post_id is required' });
        }
        const postData = await post.getPostById(postid);
        if (!postData) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const likeData = await like.createLike(user_id, postid);
        await notificationService.createActivityNotification({
            user_id: postData.user_id,
            actor_id: user_id,
            type: 'like',
            post_id: postid,
        });
        return res.status(201).json({ data: likeData });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error creating like', error });
    }
};
exports.createLike = createLike;
const createComment = async (req, res) => {
    try {
        const { post_id } = req.params;
        const { content } = req.body;
        const user_id = req.user.id; // lấy từ token
        const postid = Array.isArray(post_id) ? post_id[0] : post_id;
        if (!postid || typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({ message: 'post_id and content are required' });
        }
        const parentPost = await post.getPostById(postid);
        if (!parentPost) {
            return res.status(404).json({ message: 'Post not found' });
        }
        const comment = await post.createComment(postid, user_id, content.trim());
        await notificationService.createActivityNotification({
            user_id: parentPost.user_id,
            actor_id: user_id,
            type: 'reply',
            post_id: postid,
        });
        return res.status(201).json({ data: comment });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error creating comment', error });
    }
};
exports.createComment = createComment;
const createPost = async (req, res) => {
    try {
        const { content, visibility = 'public' } = req.body ?? {};
        const user_id = req.user.id; // lấy từ token
        if (typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({ message: 'content is required' });
        }
        if (!['public', 'followers', 'private'].includes(visibility)) {
            return res.status(400).json({ message: 'visibility must be public, followers, or private' });
        }
        const createdPost = await post.createPost(user_id, content.trim(), visibility);
        return res.status(201).json({ data: createdPost });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error creating post', error });
    }
};
exports.createPost = createPost;
const deleteLike = async (req, res) => {
    try {
        const { likeid } = req.params;
        const likeId = Array.isArray(likeid) ? likeid[0] : likeid;
        if (!likeId) {
            return res.status(400).json({ message: 'like id is required' });
        }
        await like.deletelike(likeId);
        return res.status(204).send();
    }
    catch (error) {
        return res.status(500).json({ message: 'Error deleting like', error });
    }
};
exports.deleteLike = deleteLike;
const getpostbyuserid = async (req, res) => {
    try {
        const { user_id } = req.params;
        const userid = Array.isArray(user_id) ? user_id[0] : user_id;
        const viewerId = req.user.id;
        const profileUser = await userService.getUserById(userid);
        if (!profileUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (profileUser.is_private === 1 && viewerId !== userid) {
            return res.status(403).json({ message: 'This account is private' });
        }
        const postdata = await post.getPostByUserId(userid);
        if (!postdata || postdata.length === 0) {
            return res.status(404).json({ message: 'post not found' });
        }
        return res.status(200).json({ data: postdata });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching post', error });
    }
};
exports.getpostbyuserid = getpostbyuserid;
const getMyReplies = async (req, res) => {
    try {
        const userId = typeof req.query.user_id === 'string' ? req.query.user_id : '';
        if (!userId) {
            return res.status(400).json({ message: 'user_id is required' });
        }
        const replies = await post.getRepliesByUserId(userId);
        return res.status(200).json({ data: replies });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching replies', error });
    }
};
exports.getMyReplies = getMyReplies;
const getMyLikedPosts = async (req, res) => {
    try {
        const userId = req.user.id;
        const likedPosts = await post.getLikedPostsByUserId(userId);
        return res.status(200).json({ data: likedPosts });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching liked posts', error });
    }
};
exports.getMyLikedPosts = getMyLikedPosts;
const getAllposts = async (req, res) => {
    try {
        const userId = req.user.id;
        const postdata = await post.getallpost(userId);
        if (!postdata || postdata.length == 0) {
            return res.status(404).json({ message: 'Post not found' });
        }
        return res.status(200).json({ data: postdata });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching post', error });
    }
};
exports.getAllposts = getAllposts;
const searchPosts = async (req, res) => {
    try {
        const keyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
        if (!keyword) {
            return res.status(400).json({ message: 'Keyword is required' });
        }
        const postData = await post.searchPosts(keyword);
        return res.status(200).json({ data: postData });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error searching posts', error });
    }
};
exports.searchPosts = searchPosts;
const getpicbypost = async (req, res) => {
    try {
        const { post_id } = req.params;
        const postid = Array.isArray(post_id) ? post_id[0] : post_id;
        const postdata = await post.getpostpic(postid);
        if (!postdata) {
            return res.status(404).json({ message: 'Post pic not found' });
        }
        return res.status(200).json({ data: postdata });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching post pic', error });
    }
};
exports.getpicbypost = getpicbypost;
const getCommentsByPost = async (req, res) => {
    try {
        const { post_id } = req.params;
        const postid = Array.isArray(post_id) ? post_id[0] : post_id;
        const comments = await post.getCommentsByPost(postid);
        return res.status(200).json({ data: comments ?? [] });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching comments', error });
    }
};
exports.getCommentsByPost = getCommentsByPost;
//like---------------------------------------------------
const getlikebypost = async (req, res) => {
    try {
        const { post_id } = req.params;
        const postid = Array.isArray(post_id) ? post_id[0] : post_id;
        const postdata = await like.getlikesbypost(postid);
        if (!postdata) {
            return res.status(404).json({ message: 'Post like not found' });
        }
        return res.status(200).json({ data: postdata });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching post like', error });
    }
};
exports.getlikebypost = getlikebypost;
