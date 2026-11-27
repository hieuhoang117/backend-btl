"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const fetchpostController_1 = require("../controllers/fetchpostController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
router.get('/feed', authMiddleware_1.verifyToken, fetchpostController_1.getFeed);
exports.default = router;
