"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Repost = {
    create: db_1.default.reposts.create,
    findUnique: db_1.default.reposts.findUnique,
    findMany: db_1.default.reposts.findMany,
    delete: db_1.default.reposts.delete,
};
exports.default = Repost;
