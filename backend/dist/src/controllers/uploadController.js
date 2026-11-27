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
exports.deleteAvatar = exports.uploadAvatar = void 0;
const uploadService_1 = require("../services/uploadService");
const userService = __importStar(require("../services/userService"));
const DEFAULT_AVATAR_PUBLIC_ID = 'default-avatar-icon-of-social-media-user-vector';
const uploadAvatar = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Không có file được gửi lên' });
        }
        const result = await (0, uploadService_1.uploadImageToCloudinary)(req.file.buffer, 'avatars');
        res.status(200).json({
            message: 'Upload thành công',
            data: {
                url: result.secure_url,
                public_id: result.public_id,
            },
        });
    }
    catch (error) {
        res.status(500).json({ message: 'Upload thất bại', error });
    }
};
exports.uploadAvatar = uploadAvatar;
const deleteAvatar = async (req, res) => {
    try {
        const requesterId = req.user?.id;
        const publicId = typeof req.body?.public_id === 'string' ? req.body.public_id.trim() : '';
        if (!requesterId) {
            return res.status(401).json({ message: 'Authentication is required' });
        }
        if (!publicId) {
            return res.status(400).json({ message: 'public_id không được cung cấp' });
        }
        if (publicId === DEFAULT_AVATAR_PUBLIC_ID) {
            return res.status(400).json({ message: 'Không thể xóa ảnh avatar mặc định' });
        }
        const user = await userService.getUserById(requesterId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.cloudinary_public_id !== publicId) {
            return res.status(403).json({ message: 'Bạn không thể xóa ảnh không thuộc avatar hiện tại của mình' });
        }
        await (0, uploadService_1.deleteImageFromCloudinary)(publicId);
        res.status(200).json({ message: 'Xóa ảnh đại diện thành công' });
    }
    catch (error) {
        res.status(500).json({ message: 'Xóa ảnh đại diện thất bại', error });
    }
};
exports.deleteAvatar = deleteAvatar;
