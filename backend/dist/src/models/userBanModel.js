"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const UserBan = {
    create: db_1.default.user_bans.create,
    findUnique: db_1.default.user_bans.findUnique,
    findMany: db_1.default.user_bans.findMany,
    update: db_1.default.user_bans.update,
    delete: db_1.default.user_bans.delete,
};
exports.default = UserBan;
