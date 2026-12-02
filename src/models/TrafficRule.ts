import mongoose, { Schema, type Document } from 'mongoose';

export interface ITrafficRule extends Document {
    source: string;
    adsShow: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const trafficRuleSchema = new Schema<ITrafficRule>(
    {
        source: {
            type: String,
            required: true,
            unique: true,
            index: true,
            lowercase: true,
            trim: true,
        },
        adsShow: { type: Boolean, default: false },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<ITrafficRule>('TrafficRule', trafficRuleSchema);