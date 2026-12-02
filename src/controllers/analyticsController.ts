import { type Request, type Response, type NextFunction } from 'express';
import Analytics from '../models/Analytics.js';

// Track a single event
export const trackEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { deviceId, action, task, screen, sessionDuration, metadata } = req.body;

        if (!deviceId || !action) {
            return res.status(400).json({
                success: false,
                message: 'deviceId and action are required',
            });
        }

        // Get IP from request
        const ipAddress =
            (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
            req.socket?.remoteAddress ||
            '';

        const event = await Analytics.create({
            deviceId,
            ipAddress,
            action,
            task: task || '',
            screen: screen || '',
            sessionDuration: sessionDuration || 0,
            metadata: metadata || {},
        });

        res.status(201).json({ success: true, data: event });
    } catch (error) {
        next(error);
    }
};

// Track multiple events at once (batch)
export const trackBatch = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { events } = req.body;

        if (!events || !Array.isArray(events) || events.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'events array is required',
            });
        }

        const ipAddress =
            (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
            req.socket?.remoteAddress ||
            '';

        const enrichedEvents = events.map((event: any) => ({
            ...event,
            ipAddress,
            timestamp: event.timestamp || new Date(),
        }));

        const result = await Analytics.insertMany(enrichedEvents);

        res.status(201).json({ success: true, count: result.length });
    } catch (error) {
        next(error);
    }
};

// Get analytics for a specific device
export const getDeviceAnalytics = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { deviceId } = req.params;

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: 'deviceId is required',
            });
        }

        const analytics = await Analytics.find({ deviceId })
            .sort({ timestamp: -1 })
            .limit(100);

        res.json({ success: true, data: analytics });
    } catch (error) {
        next(error);
    }
};

// Get summary stats (for admin/dashboard)
export const getSummary = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const totalDevices = await Analytics.distinct('deviceId');
        const totalEvents = await Analytics.countDocuments();

        const taskBreakdown = await Analytics.aggregate([
            { $match: { action: 'task_click' } },
            { $group: { _id: '$task', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const activeDevices24h = await Analytics.distinct('deviceId', {
            timestamp: { $gte: last24h },
        });

        res.json({
            success: true,
            data: {
                totalDevices: totalDevices.length,
                totalEvents,
                activeDevices24h: activeDevices24h.length,
                taskBreakdown,
            },
        });
    } catch (error) {
        next(error);
    }
};