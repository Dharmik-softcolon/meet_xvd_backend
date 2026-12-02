import { type Request, type Response, type NextFunction } from 'express';
import History from '../models/History.js';

export const saveHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId, type, query, result } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId is required',
      });
    }

    const history = await History.create({
      deviceId,
      type,
      query,
      result,
    });

    res.status(201).json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId } = req.query;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId query param is required',
      });
    }

    const history = await History.find({ deviceId: deviceId as string })
        .sort({ timestamp: -1 })
        .limit(100);

    res.json({ success: true, data: history });
  } catch (error) {
    next(error);
  }
};

export const deleteHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId } = req.query;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId query param is required',
      });
    }

    await History.deleteMany({ deviceId: deviceId as string });

    res.json({ success: true, message: 'History cleared' });
  } catch (error) {
    next(error);
  }
};