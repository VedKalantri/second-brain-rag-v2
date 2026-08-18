import { ActivityLog } from '@/types';
import { mockActivityLogs, addMockActivityLog } from './mockData';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getActivityLogs(): Promise<ActivityLog[]> {
  await delay(200);
  return [...mockActivityLogs];
}

export async function syncSource(source: string): Promise<{ success: boolean; timestamp: string }> {
  await delay(1200); // sync takes slightly longer
  const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  
  addMockActivityLog('sync', 'Synchronized Source Integration:', `${source} Sync at ${timestamp}`);
  
  return {
    success: true,
    timestamp
  };
}
