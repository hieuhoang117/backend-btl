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
exports.listAdminReports = listAdminReports;
exports.getAdminReportStats = getAdminReportStats;
exports.getAdminReportDetail = getAdminReportDetail;
exports.resolveAdminReport = resolveAdminReport;
const client_1 = require("@prisma/client");
const adminReportService = __importStar(require("../services/adminReportService"));
const getRouteParam = (value) => Array.isArray(value) ? value[0] : value;
const getQueryString = (value) => typeof value === 'string' && value.trim() ? value.trim() : undefined;
function parsePositiveInteger(value, fallback, maximum) {
    const raw = getQueryString(value);
    if (!raw)
        return fallback;
    const parsed = Number(raw);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum)
        return null;
    return parsed;
}
function parseDate(value, endOfDay = false) {
    const raw = getQueryString(value);
    if (!raw)
        return undefined;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw))
        return null;
    const parsed = new Date(`${raw}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== raw)
        return null;
    return parsed;
}
async function listAdminReports(req, res) {
    const page = parsePositiveInteger(req.query.page, 1, Number.MAX_SAFE_INTEGER);
    const pageSize = parsePositiveInteger(req.query.pageSize, 10, 100);
    if (page === null || pageSize === null) {
        return res.status(400).json({ message: 'Số trang hoặc kích thước trang không hợp lệ.' });
    }
    const status = getQueryString(req.query.status);
    const targetType = getQueryString(req.query.targetType);
    const dateFrom = parseDate(req.query.dateFrom);
    const dateTo = parseDate(req.query.dateTo, true);
    if (status && !Object.values(client_1.reports_status).includes(status)) {
        return res.status(400).json({ message: 'Trạng thái báo cáo không hợp lệ.' });
    }
    if (targetType && targetType !== 'post' && targetType !== 'user') {
        return res.status(400).json({ message: 'Loại đối tượng không hợp lệ.' });
    }
    if (dateFrom === null || dateTo === null || (dateFrom && dateTo && dateFrom > dateTo)) {
        return res.status(400).json({ message: 'Khoảng thời gian không hợp lệ.' });
    }
    try {
        const result = await adminReportService.listAdminReports({
            page,
            pageSize,
            ...(status ? { status: status } : {}),
            ...(targetType ? { targetType: targetType } : {}),
            ...(getQueryString(req.query.reason) ? { reason: getQueryString(req.query.reason) } : {}),
            ...(dateFrom ? { dateFrom } : {}),
            ...(dateTo ? { dateTo } : {}),
            ...(getQueryString(req.query.reporterKeyword)
                ? { reporterKeyword: getQueryString(req.query.reporterKeyword) }
                : {}),
        });
        return res.status(200).json(result);
    }
    catch (error) {
        console.error('Error listing admin reports:', error);
        return res.status(500).json({ message: 'Không thể tải danh sách báo cáo.' });
    }
}
async function getAdminReportStats(_req, res) {
    try {
        const stats = await adminReportService.getAdminReportStats();
        return res.status(200).json(stats);
    }
    catch (error) {
        console.error('Error fetching admin report stats:', error);
        return res.status(500).json({ message: 'Không thể tải thống kê báo cáo.' });
    }
}
async function getAdminReportDetail(req, res) {
    const id = getRouteParam(req.params.id);
    if (!id)
        return res.status(400).json({ message: 'Thiếu mã báo cáo.' });
    try {
        const report = await adminReportService.getAdminReportDetail(id);
        return res.status(200).json(report);
    }
    catch (error) {
        if (error instanceof adminReportService.ReportNotFoundError) {
            return res.status(404).json({ message: error.message });
        }
        console.error('Error fetching admin report detail:', error);
        return res.status(500).json({ message: 'Không thể tải chi tiết báo cáo.' });
    }
}
async function resolveAdminReport(req, res) {
    const id = getRouteParam(req.params.id);
    const body = req.body;
    const actions = ['remove_post', 'hide_post', 'ban_user', 'warn_user', 'dismiss'];
    if (!id)
        return res.status(400).json({ message: 'Thiếu mã báo cáo.' });
    if (typeof body?.action !== 'string' || !actions.includes(body.action)) {
        return res.status(400).json({ message: 'Thao tác xử lý không hợp lệ.' });
    }
    if (body.reason !== undefined && typeof body.reason !== 'string') {
        return res.status(400).json({ message: 'Lý do xử lý không hợp lệ.' });
    }
    const adminId = req.user?.id;
    if (typeof adminId !== 'string')
        return res.status(401).json({ message: 'Không xác định được quản trị viên.' });
    try {
        const report = await adminReportService.resolveAdminReport(id, adminId, {
            action: body.action,
            ...(typeof body.reason === 'string' ? { reason: body.reason } : {}),
        });
        return res.status(200).json(report);
    }
    catch (error) {
        if (error instanceof adminReportService.ReportNotFoundError) {
            return res.status(404).json({ message: error.message });
        }
        if (error instanceof adminReportService.ReportConflictError) {
            return res.status(409).json({ message: error.message });
        }
        if (error instanceof adminReportService.ReportInputError) {
            return res.status(400).json({ message: error.message });
        }
        console.error('Error resolving admin report:', error);
        return res.status(500).json({ message: 'Không thể xử lý báo cáo.' });
    }
}
