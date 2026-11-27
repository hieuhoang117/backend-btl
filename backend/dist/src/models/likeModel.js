"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Like = {
    create: db_1.default.likes.create,
    findUnique: db_1.default.likes.findUnique,
    getpostlike: async (id) => {
        return await db_1.default.likes.findMany({
            where: { post_id: id },
            select: {
                id: true,
                user_id: true
            }
        });
    },
    delete: db_1.default.likes.delete,
};
exports.default = Like;
