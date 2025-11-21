import { Session, SessionMetrics, ProductivityReport } from './types.js';
export declare class ProductivityTracker {
    startSession(task: string, aiAssisted: boolean): Promise<Session>;
    endSession(sessionId: string, metrics: Partial<SessionMetrics>): Promise<Session>;
    generateReport(): Promise<ProductivityReport>;
    private loadSessions;
    private saveSessions;
}
