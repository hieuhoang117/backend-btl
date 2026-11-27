"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Block = {
    create: db_1.default.blocks.create,
    findUnique: db_1.default.blocks.findUnique,
    findMany: db_1.default.blocks.findMany,
    update: db_1.default.blocks.update,
    delete: db_1.default.blocks.delete,
};
exports.default = Block;
