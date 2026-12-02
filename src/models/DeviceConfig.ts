import mongoose, { Schema, type Document } from 'mongoose';

export interface IDeviceConfig extends Document {
    deviceId: string;
    installer: string;
    referrer: string;
    referrerParsed: Record<string, string>;
    detectedSource: string;
    isFromAd: boolean;
    ipAddress: string;
    firstSeen: Date;
    lastSeen: Date;
}

const deviceConfigSchema = new Schema<IDeviceConfig>({
    deviceId: { type: String, required: true, unique: true, index: true },
    installer: { type: String, default: '' },
    referrer: { type: String, default: '' },
    referrerParsed: { type: Schema.Types.Mixed, default: {} },
    detectedSource: { type: String, default: 'unknown' },
    isFromAd: { type: Boolean, default: false, index: true },
    ipAddress: { type: String, default: '' },
    firstSeen: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now },
});

export default mongoose.model<IDeviceConfig>('DeviceConfig', deviceConfigSchema);