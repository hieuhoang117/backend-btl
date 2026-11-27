"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Hashtag = {
    create: db_1.default.hashtags.create,
    findUnique: db_1.default.hashtags.findUnique,
    findMany: db_1.default.hashtags.findMany,
    update: db_1.default.hashtags.update,
    delete: db_1.default.hashtags.delete,
};
exports.default = Hashtag;
