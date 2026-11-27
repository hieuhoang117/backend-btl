"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const db_1 = __importDefault(require("../config/db"));
const Report = {
    create: db_1.default.reports.create,
    findUnique: db_1.default.reports.findUnique,
    findMany: db_1.default.reports.findMany,
    update: db_1.default.reports.update,
    delete: db_1.default.reports.delete,
};
exports.default = Report;
