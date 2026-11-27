"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Notification = {
    create: db_1.default.notifications.create,
    findUnique: db_1.default.notifications.findUnique,
    findMany: db_1.default.notifications.findMany,
    update: db_1.default.notifications.update,
    updateMany: db_1.default.notifications.updateMany,
    delete: db_1.default.notifications.delete,
};
exports.default = Notification;
