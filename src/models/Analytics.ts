import mongoose, { Schema, type Document } from 'mongoose';

export interface IAnalytics extends Document {
    deviceId: string;
    ipAddress: string;
    action: 'app_open' | 'task_click' | 'session_end' | 'feature_use';
    task: string;
    screen: string;
    sessionDuration: number;
    metadata: Record<string, any>;
    timestamp: Date;
}

const analyticsSchema = new Schema<IAnalytics>({
    deviceId: { type: String, required: true, index: true },
    ipAddress: { type: String, default: '' },
    action: {
        type: String,
        enum: ['app_open', 'task_click', 'session_end', 'feature_use'],
        required: true,
    },
    task: { type: String, default: '' },
    screen: { type: String, default: '' },
    sessionDuration: { type: Number, default: 0 },
    metadata: { type: Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now },
});

// Index for efficient queries
analyticsSchema.index({ deviceId: 1, timestamp: -1 });
analyticsSchema.index({ action: 1, timestamp: -1 });

export default mongoose.model<IAnalytics>('Analytics', analyticsSchema);