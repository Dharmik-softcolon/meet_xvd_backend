import { type Request, type Response, type NextFunction } from 'express';

const MOCK_TRENDS = [
  { id: '1', name: '#Trending', value: 245000, trend: 'up', percentage: 12.5 },
  { id: '2', name: '#ViralComedy', value: 182000, trend: 'up', percentage: 8.2 },
  { id: '3', name: '#MusicVideo', value: 155000, trend: 'stable', percentage: 0 },
  { id: '4', name: '#GamingClip', value: 98000, trend: 'down', percentage: 3.1 },
  { id: '5', name: '#TechReview', value: 45000, trend: 'up', percentage: 15.0 },
];

const MOCK_TIPS = [
  { id: '1', title: 'High Quality Downloads', content: 'Choose the highest resolution available (1080p or 4K) for a premium offline viewing experience.', category: 'Quality' },
  { id: '2', title: 'Secure Browsing', content: 'Use our built-in secure browser to navigate safely. Avoid clicking on external popups and redirects.', category: 'Security' },
  { id: '3', title: 'Save Storage Space', content: 'If your device storage is running low, try downloading in 480p or 720p to save up to 70% space.', category: 'Storage' },
  { id: '4', title: 'Organize Offline Play', content: 'Use the built-in media player to organize your downloads, play clips, and enjoy ad-free offline entertainment.', category: 'Playback' },
  { id: '5', title: 'Keep App Updated', content: 'Social media links change frequently. Keeping the app updated ensures all download engines work smoothly.', category: 'Updates' },
];

export const getMarketTrends = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // In a real app, this would fetch from a database or external API
    res.json({ success: true, data: MOCK_TRENDS });
  } catch (error) {
    next(error);
  }
};

export const getProTips = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // In a real app, this would fetch from a database or external API
    res.json({ success: true, data: MOCK_TIPS });
  } catch (error) {
    next(error);
  }
};
