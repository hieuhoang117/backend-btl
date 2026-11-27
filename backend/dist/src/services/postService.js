"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletelike = exports.createLike = exports.getlikesbypost = exports.getCommentsByPost = exports.createPostImage = exports.getPostOwner = exports.createPost = exports.createComment = exports.getpostpic = exports.searchPosts = exports.getallpost = exports.getLikedPostsByUserId = exports.getRepliesByUserId = exports.getPostByUserId = exports.updatePostStatus = exports.updatePostVisibility = exports.getPostById = void 0;
const likeModel_1 = __importDefault(require("../models/likeModel"));
const postModel_1 = __importDefault(require("../models/postModel"));
//post----------------------------------------
const getPostById = async (id) => {
    return await postModel_1.default.getbyId(id);
};
exports.getPostById = getPostById;
const updatePostVisibility = async (id, visibility) => {
    return await postModel_1.default.updateVisibility(id, visibility);
};
exports.updatePostVisibility = updatePostVisibility;
const updatePostStatus = async (id, status) => {
    return await postModel_1.default.updateStatus(id, status);
};
exports.updatePostStatus = updatePostStatus;
const getPostByUserId = async (user_id) => {
    return await postModel_1.default.getpostbyuserid(user_id);
};
exports.getPostByUserId = getPostByUserId;
const getRepliesByUserId = async (user_id) => {
    return await postModel_1.default.getRepliesByUserId(user_id);
};
exports.getRepliesByUserId = getRepliesByUserId;
const getLikedPostsByUserId = async (user_id) => {
    return await postModel_1.default.getLikedPostsByUserId(user_id);
};
exports.getLikedPostsByUserId = getLikedPostsByUserId;
const getallpost = async (userId) => {
    return await postModel_1.default.getallpost(userId);
};
exports.getallpost = getallpost;
const searchPosts = async (keyword) => {
    return await postModel_1.default.searchPosts(keyword);
};
exports.searchPosts = searchPosts;
const getpostpic = async (post_id) => {
    return await postModel_1.default.getpictrbypost(post_id);
};
exports.getpostpic = getpostpic;
const createComment = async (post_id, user_id, content) => {
    return await postModel_1.default.createComment({
        user_id,
        parent_post_id: post_id,
        content,
    });
};
exports.createComment = createComment;
const createPost = async (user_id, content, visibility) => {
    return await postModel_1.default.createPost({
        user_id,
        content,
        visibility,
    });
};
exports.createPost = createPost;
const getPostOwner = async (post_id) => {
    return await postModel_1.default.getPostOwner(post_id);
};
exports.getPostOwner = getPostOwner;
const createPostImage = async (post_id, url) => {
    return await postModel_1.default.createPostImage(post_id, url);
};
exports.createPostImage = createPostImage;
const getCommentsByPost = async (post_id) => {
    return await postModel_1.default.getCommentsByPostId(post_id);
};
exports.getCommentsByPost = getCommentsByPost;
//like---------------------------------------------------
const getlikesbypost = async (post_id) => {
    return await likeModel_1.default.getpostlike(post_id);
};
exports.getlikesbypost = getlikesbypost;
const createLike = async (user_id, post_id) => {
    return await likeModel_1.default.create({
        data: {
            user_id,
            post_id,
        },
    });
};
exports.createLike = createLike;
const deletelike = async (id) => {
    return await likeModel_1.default.delete({
        where: { id },
    });
};
exports.deletelike = deletelike;
