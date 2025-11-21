export interface Session {
    id: string;
    task: string;
    startTime: string;
    endTime?: string;
    duration?: number;
    aiAssisted: boolean;
    metrics: SessionMetrics;
}
export interface SessionMetrics {
    linesAdded: number;
    linesDeleted: number;
    filesChanged: number;
    testsRun: number;
    testsFailed: number;
    debuggingTime: number;
    codeChurn: number;
}
export interface ProductivityReport {
    totalSessions: number;
    aiSessions: number;
    manualSessions: number;
    avgTimeAI: number;
    avgTimeManual: number;
    productivityDelta: number;
    realDelta: string;
}
