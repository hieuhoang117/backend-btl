"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_blocking_1 = require("../controllers/admin_blocking");
const router = (0, express_1.Router)();
router.get('/', admin_blocking_1.getBlocks);
router.post('/', admin_blocking_1.createBlock);
router.delete('/:id', admin_blocking_1.deleteBlock);
exports.default = router;
