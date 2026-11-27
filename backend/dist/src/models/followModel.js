"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Follow = {
    create: db_1.default.follows.create,
    findUnique: db_1.default.follows.findUnique,
    findMany: db_1.default.follows.findMany,
    update: db_1.default.follows.update,
    delete: db_1.default.follows.delete,
    deleteMany: db_1.default.follows.deleteMany,
};
exports.default = Follow;
