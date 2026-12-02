import mongoose, { Schema, type Document } from 'mongoose';

export interface ICounterState extends Document {
  deviceId: string;
  count: number;
}

const counterStateSchema = new Schema<ICounterState>({
  deviceId: { type: String, required: true, unique: true, index: true },
  count: { type: Number, default: 0 },
});

export default mongoose.model<ICounterState>('CounterState', counterStateSchema);