"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteBlock = exports.createBlock = exports.getBlocks = void 0;
const blockModel_1 = __importDefault(require("../models/blockModel"));
const getParam = (value) => Array.isArray(value) ? value[0] : value;
const getBlocks = async (_req, res) => {
    try {
        const blocks = await blockModel_1.default.findMany({
            include: {
                users_blocks_user_idTousers: { select: { id: true, username: true } },
                users_blocks_target_user_idTousers: { select: { id: true, username: true } },
            },
            orderBy: { created_at: 'desc' },
        });
        return res.status(200).json({ data: blocks });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error fetching blocks', error });
    }
};
exports.getBlocks = getBlocks;
const createBlock = async (req, res) => {
    try {
        const { user_id, target_user_id, type } = req.body;
        if (!user_id || !target_user_id || !['block', 'mute'].includes(type)) {
            return res.status(400).json({ message: 'Invalid block data' });
        }
        const block = await blockModel_1.default.create({
            data: { user_id, target_user_id, type },
        });
        return res.status(201).json({ message: 'Block created', data: block });
    }
    catch (error) {
        return res.status(500).json({ message: 'Error creating block', error });
    }
};
exports.createBlock = createBlock;
const deleteBlock = async (req, res) => {
    try {
        const id = getParam(req.params.id);
        if (!id)
            return res.status(400).json({ message: 'Block id is required' });
        await blockModel_1.default.delete({ where: { id } });
        return res.status(204).send();
    }
    catch (error) {
        return res.status(500).json({ message: 'Error deleting block', error });
    }
};
exports.deleteBlock = deleteBlock;
