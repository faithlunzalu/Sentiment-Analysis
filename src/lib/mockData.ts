export type Sentiment = 'positive' | 'neutral' | 'negative';
export type Platform = 'twitter' | 'facebook' | 'instagram';

export interface Post {
  id: string;
  platform: Platform;
  handle: string;
  authorName: string;
  text: string;
  timestamp: string;
  relativeTime: string;
  sentiment: Sentiment;
  likes: number;
  shares: number;
  comments: number;
  isInfluencer?: boolean;
}

export interface Alert {
  id: string;
  type: 'spike' | 'outage' | 'influencer';
  title: string;
  message: string;
  timestamp: string;
  platform?: Platform;
  severity: 'high' | 'medium' | 'low';
}

export const initialPosts: Post[] = [
{
  id: 'p1',
  platform: 'twitter',
  handle: '@alex_dev',
  authorName: 'Alex Chen',
  text: 'The new mobile app update for @GlobalBank is incredibly fast. Transfers take literally 2 seconds now. Great job team! 🚀',
  timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
  relativeTime: '2 mins ago',
  sentiment: 'positive',
  likes: 45,
  shares: 12,
  comments: 3
},
{
  id: 'p2',
  platform: 'facebook',
  handle: 'sarah.jenkins',
  authorName: 'Sarah Jenkins',
  text: 'Is anyone else having trouble logging into the corporate portal? It keeps giving me an Error 503. Need to process payroll today...',
  timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
  relativeTime: '5 mins ago',
  sentiment: 'negative',
  likes: 12,
  shares: 4,
  comments: 8
},
{
  id: 'p3',
  platform: 'twitter',
  handle: '@fintech_insider',
  authorName: 'Fintech Insider',
  text: 'Interesting move by @GlobalBank to reduce international wire fees by 50%. This will definitely shake up the remittance market.',
  timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  relativeTime: '12 mins ago',
  sentiment: 'neutral',
  likes: 342,
  shares: 89,
  comments: 45,
  isInfluencer: true
},
{
  id: 'p4',
  platform: 'instagram',
  handle: '@lifestyle_mia',
  authorName: 'Mia Wong',
  text: 'Just got my new metal premium card! The packaging is so sleek ✨ #banking #premium',
  timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  relativeTime: '15 mins ago',
  sentiment: 'positive',
  likes: 1205,
  shares: 34,
  comments: 88,
  isInfluencer: true
},
{
  id: 'p5',
  platform: 'twitter',
  handle: '@crypto_dave',
  authorName: 'Dave Smith',
  text: 'Customer service has been on hold for 45 minutes. Absolutely unacceptable for a "premium" account tier. @GlobalBankSupport',
  timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
  relativeTime: '22 mins ago',
  sentiment: 'negative',
  likes: 8,
  shares: 2,
  comments: 1
},
{
  id: 'p6',
  platform: 'facebook',
  handle: 'john.doe.biz',
  authorName: 'John Doe',
  text: 'The recent changes to the business loan terms are confusing. Can someone from the SME team reach out?',
  timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  relativeTime: '35 mins ago',
  sentiment: 'neutral',
  likes: 3,
  shares: 0,
  comments: 2
}];


export const upcomingPosts: Post[] = [
{
  id: 'up1',
  platform: 'twitter',
  handle: '@startup_founder',
  authorName: 'Jessica Lee',
  text: 'Just integrated the new payment gateway API. Documentation was super clear, saved us weeks of dev time. 💻💳',
  timestamp: new Date().toISOString(),
  relativeTime: 'Just now',
  sentiment: 'positive',
  likes: 0,
  shares: 0,
  comments: 0
},
{
  id: 'up2',
  platform: 'twitter',
  handle: '@angry_customer99',
  authorName: 'Mark T.',
  text: 'App is down AGAIN. This is the third time this month. I am switching banks tomorrow. @GlobalBank',
  timestamp: new Date().toISOString(),
  relativeTime: 'Just now',
  sentiment: 'negative',
  likes: 0,
  shares: 0,
  comments: 0
},
{
  id: 'up3',
  platform: 'instagram',
  handle: '@local_cafe',
  authorName: 'The Daily Grind',
  text: 'Our POS system is finally working again after the morning outage. Thanks to the support team for the quick fix!',
  timestamp: new Date().toISOString(),
  relativeTime: 'Just now',
  sentiment: 'positive',
  likes: 0,
  shares: 0,
  comments: 0
},
{
  id: 'up4',
  platform: 'facebook',
  handle: 'robert.williams',
  authorName: 'Robert Williams',
  text: 'Does anyone know what the current interest rate is for the high-yield savings account? The website shows two different numbers.',
  timestamp: new Date().toISOString(),
  relativeTime: 'Just now',
  sentiment: 'neutral',
  likes: 0,
  shares: 0,
  comments: 0
}];


export const mockAlerts: Alert[] = [
{
  id: 'a1',
  type: 'outage',
  title: 'Service Outage Detection',
  message:
  'Multiple users reporting Error 503 on the Corporate Portal login page.',
  timestamp: '5 mins ago',
  platform: 'facebook',
  severity: 'high'
},
{
  id: 'a2',
  type: 'influencer',
  title: 'High-Impact Mention',
  message:
  '@fintech_insider (250k followers) mentioned the new international wire fee reduction.',
  timestamp: '12 mins ago',
  platform: 'twitter',
  severity: 'medium'
},
{
  id: 'a3',
  type: 'spike',
  title: 'Negative Sentiment Spike',
  message:
  '15% increase in negative sentiment related to "hold times" and "customer service" in the last hour.',
  timestamp: '1 hour ago',
  severity: 'medium'
}];


export const chartData1H = [
{ time: '10:00', positive: 45, neutral: 30, negative: 15 },
{ time: '10:10', positive: 48, neutral: 28, negative: 18 },
{ time: '10:20', positive: 52, neutral: 35, negative: 12 },
{ time: '10:30', positive: 50, neutral: 40, negative: 25 }, // Spike in negative
{ time: '10:40', positive: 45, neutral: 38, negative: 35 },
{ time: '10:50', positive: 42, neutral: 35, negative: 28 },
{ time: '11:00', positive: 48, neutral: 32, negative: 20 }];


export const chartData24H = [
{ time: '00:00', positive: 120, neutral: 80, negative: 40 },
{ time: '04:00', positive: 90, neutral: 60, negative: 30 },
{ time: '08:00', positive: 250, neutral: 150, negative: 80 },
{ time: '12:00', positive: 380, neutral: 220, negative: 150 },
{ time: '16:00', positive: 310, neutral: 190, negative: 120 },
{ time: '20:00', positive: 200, neutral: 120, negative: 70 }];


export const chartData7D = [
{ time: 'Mon', positive: 1200, neutral: 800, negative: 400 },
{ time: 'Tue', positive: 1350, neutral: 850, negative: 380 },
{ time: 'Wed', positive: 1100, neutral: 900, negative: 600 }, // Outage day
{ time: 'Thu', positive: 1400, neutral: 750, negative: 350 },
{ time: 'Fri', positive: 1500, neutral: 800, negative: 300 },
{ time: 'Sat', positive: 900, neutral: 500, negative: 200 },
{ time: 'Sun', positive: 850, neutral: 450, negative: 180 }];