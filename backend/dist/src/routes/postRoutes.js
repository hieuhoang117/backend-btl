"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const postController_1 = require("../controllers/postController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const router = (0, express_1.Router)();
//post-----------------------
router.get('/postbyuser/:user_id', authMiddleware_1.verifyToken, postController_1.getpostbyuserid);
router.get('/my/replies', authMiddleware_1.verifyToken, postController_1.getMyReplies);
router.get('/my/liked-posts', authMiddleware_1.verifyToken, postController_1.getMyLikedPosts);
router.get('/allPost', authMiddleware_1.verifyToken, postController_1.getAllposts);
router.get('/search', postController_1.searchPosts);
router.post('/creatPost', authMiddleware_1.verifyToken, postController_1.createPost);
router.get('/getpostpic/:post_id', postController_1.getpicbypost);
router.patch('/:post_id/visibility', authMiddleware_1.verifyToken, postController_1.updatePostVisibility);
router.patch('/:post_id/status', authMiddleware_1.verifyToken, postController_1.removePost);
router.post('/:post_id/media', authMiddleware_1.verifyToken, uploadMiddleware_1.upload.single('image'), postController_1.addPostImage);
router.get('/:post_id/comments', postController_1.getCommentsByPost);
router.post('/:post_id/comments', authMiddleware_1.verifyToken, postController_1.createComment);
router.get('/:id', postController_1.getPostById);
//like-----------------------
router.post('/like/:post_id', authMiddleware_1.verifyToken, postController_1.createLike);
router.get('/getlikebypost/:post_id', postController_1.getlikebypost);
router.delete('/deletelike/:likeid', authMiddleware_1.verifyToken, postController_1.deleteLike);
exports.default = router;
