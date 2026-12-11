"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const promises_1 = require("node:fs/promises");
const node_path_1 = __importDefault(require("node:path"));
const task_routes_1 = __importDefault(require("./routes/task.routes"));
const app = (0, express_1.default)();
const port = Number(process.env.PORT ?? 3000);
const logsDir = node_path_1.default.join(__dirname, '..', 'logs');
const accessLog = node_path_1.default.join(logsDir, 'access.log');
app.use(express_1.default.json());
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
});
app.get('/api/demo', async (_req, res) => {
    await (0, promises_1.appendFile)(accessLog, new Date().toISOString() + ' GET /api/demo\n');
    res.json({
        git: {
            title: 'Advanced Git Workflow',
            detail: 'ใช้ feature branch และตรวจการเปลี่ยนแปลงผ่าน Pull Request',
        },
        docker: {
            title: 'Advanced Docker',
            detail: 'ใช้ healthcheck, network และ volume เพื่อรันหลายบริการด้วย Compose',
        },
    });
});
app.use('/api/tasks', task_routes_1.default);
app.use((_req, res) => {
    res.status(404).json({ error: 'ไม่พบเส้นทาง' });
});
const handleError = (error, _req, res, _next) => {
    if (error.type === 'entity.parse.failed') {
        res.status(400).json({ error: 'JSON ไม่ถูกต้อง' });
        return;
    }
    if (error.type === 'entity.too.large') {
        res.status(413).json({ error: 'ข้อมูลมีขนาดใหญ่เกินกำหนด' });
        return;
    }
    if (error instanceof client_1.Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        res.status(404).json({ error: 'ไม่พบงาน' });
        return;
    }
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
};
app.use(handleError);
const host = process.env.HOST ?? '0.0.0.0';
async function start() {
    await (0, promises_1.mkdir)(logsDir, { recursive: true });
    app.listen(port, host, () => {
        console.log(`Express API listening on ${host}:${port}`);
    });
}
start().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
