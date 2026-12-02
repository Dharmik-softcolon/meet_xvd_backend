import mongoose, { Schema, type Document } from 'mongoose';

export interface IHistory extends Document {
  deviceId: string;
  type: 'calculator' | 'counter' | 'quiz' | 'currency' | 'video' | 'search';
  query: string;
  result: string;
  timestamp: Date;
}

const historySchema = new Schema<IHistory>({
  deviceId: { type: String, required: true, index: true },
  type: {
    type: String,
    enum: ['calculator', 'counter', 'quiz', 'currency', 'video', 'search'],
    required: true,
  },
  query: { type: String, required: true },
  result: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

historySchema.index({ deviceId: 1, timestamp: -1 });

export default mongoose.model<IHistory>('History', historySchema);