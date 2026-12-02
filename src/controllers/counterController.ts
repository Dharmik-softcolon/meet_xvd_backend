import { type Request, type Response, type NextFunction } from 'express';
import CounterState from '../models/CounterState.js';

export const getCounter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId } = req.query;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId query param is required',
      });
    }

    let state = await CounterState.findOne({ deviceId: deviceId as string });
    if (!state) {
      state = await CounterState.create({ deviceId: deviceId as string, count: 0 });
    }

    res.json({ success: true, count: state.count });
  } catch (error) {
    next(error);
  }
};

export const updateCounter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId, count } = req.body;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId is required',
      });
    }

    const state = await CounterState.findOneAndUpdate(
        { deviceId },
        { count },
        { new: true, upsert: true }
    );

    res.json({ success: true, count: state.count });
  } catch (error) {
    next(error);
  }
};

export const deleteCounter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { deviceId } = req.query;

    if (!deviceId) {
      return res.status(400).json({
        success: false,
        message: 'deviceId query param is required',
      });
    }

    await CounterState.deleteOne({ deviceId: deviceId as string });

    res.json({ success: true, message: 'Counter deleted successfully' });
  } catch (error) {
    next(error);
  }
};