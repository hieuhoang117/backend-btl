"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAdminReportStatus = exports.getAdminAnalytics = void 0;
const client_1 = require("@prisma/client");
const adminAnalyticsService = __importStar(require("../services/adminAnalyticsService"));
const getParam = (value) => Array.isArray(value) ? value[0] : value;
const getAdminAnalytics = async (_req, res) => {
    try {
        const analytics = await adminAnalyticsService.getAdminAnalytics();
        return res.status(200).json({ data: analytics });
    }
    catch (error) {
        console.error('Error fetching admin analytics:', error);
        return res.status(500).json({ message: 'Không thể tải dữ liệu thống kê' });
    }
};
exports.getAdminAnalytics = getAdminAnalytics;
const updateAdminReportStatus = async (req, res) => {
    const id = getParam(req.params.id);
    const { status } = req.body;
    if (!id || !Object.values(client_1.reports_status).includes(status)) {
        return res.status(400).json({ message: 'Trạng thái báo cáo không hợp lệ' });
    }
    try {
        const report = await adminAnalyticsService.updateAdminReportStatus(id, status);
        return res.status(200).json({ data: report });
    }
    catch (error) {
        if (typeof error === 'object'
            && error !== null
            && 'code' in error
            && error.code === 'P2025') {
            return res.status(404).json({ message: 'Không tìm thấy báo cáo' });
        }
        console.error('Error updating admin report status:', error);
        return res.status(500).json({ message: 'Không thể cập nhật trạng thái báo cáo' });
    }
};
exports.updateAdminReportStatus = updateAdminReportStatus;
