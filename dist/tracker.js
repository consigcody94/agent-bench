import fs from 'fs/promises';
import path from 'path';
const DATA_FILE = path.join(process.cwd(), '.agent-bench.json');
export class ProductivityTracker {
    async startSession(task, aiAssisted) {
        const session = {
            id: Date.now().toString(),
            task,
            startTime: new Date().toISOString(),
            aiAssisted,
            metrics: {
                linesAdded: 0,
                linesDeleted: 0,
                filesChanged: 0,
                testsRun: 0,
                testsFailed: 0,
                debuggingTime: 0,
                codeChurn: 0,
            },
        };
        await this.saveSessions([...(await this.loadSessions()), session]);
        return session;
    }
    async endSession(sessionId, metrics) {
        const sessions = await this.loadSessions();
        const session = sessions.find(s => s.id === sessionId);
        if (!session)
            throw new Error('Session not found');
        session.endTime = new Date().toISOString();
        session.duration = new Date(session.endTime).getTime() - new Date(session.startTime).getTime();
        session.metrics = { ...session.metrics, ...metrics };
        await this.saveSessions(sessions);
        return session;
    }
    async generateReport() {
        const sessions = await this.loadSessions();
        const completed = sessions.filter(s => s.endTime);
        const aiSessions = completed.filter(s => s.aiAssisted);
        const manualSessions = completed.filter(s => !s.aiAssisted);
        const avgTimeAI = aiSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / aiSessions.length || 0;
        const avgTimeManual = manualSessions.reduce((sum, s) => sum + (s.duration || 0), 0) / manualSessions.length || 0;
        const productivityDelta = ((avgTimeManual - avgTimeAI) / avgTimeManual) * 100;
        return {
            totalSessions: completed.length,
            aiSessions: aiSessions.length,
            manualSessions: manualSessions.length,
            avgTimeAI,
            avgTimeManual,
            productivityDelta,
            realDelta: productivityDelta > 0 ? `${productivityDelta.toFixed(1)}% faster` : `${Math.abs(productivityDelta).toFixed(1)}% slower`,
        };
    }
    async loadSessions() {
        try {
            const data = await fs.readFile(DATA_FILE, 'utf-8');
            return JSON.parse(data);
        }
        catch {
            return [];
        }
    }
    async saveSessions(sessions) {
        await fs.writeFile(DATA_FILE, JSON.stringify(sessions, null, 2));
    }
}
