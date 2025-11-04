// API client for connecting to Crystal backend

import { MetadataPoint } from './metadataCollector';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface AnalysisResult {
  total_points: number;
  categories: Record<string, number>;
  patterns: string[];
  insights: string[];
  anomalies: string[];
  time_range: {
    start: number;
    end: number;
    duration_ms: number;
  };
}

export interface ValueResult {
  monthly_value: number;
  yearly_value: number;
  breakdown: Array<{
    category: string;
    data_type: string;
    estimated_value: number;
    buyers: string[];
    use_cases: string[];
    demand_level: string;
  }>;
  top_buyers: string[];
}

export interface MarketTrends {
  location_demand: string;
  behavioral_data_value: string;
  device_fingerprinting: string;
  market_sentiment: string;
  estimated_multiplier: number;
}

// Calculate value of metadata
export async function calculateValue(metadata: MetadataPoint[]): Promise<ValueResult> {
  try {
    const response = await fetch(`${API_URL}/api/v1/value/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metadata }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error calculating value:', error);
    throw error;
  }
}

// Analyze metadata for patterns and insights
export async function analyzeMetadata(metadata: MetadataPoint[]): Promise<AnalysisResult> {
  try {
    const response = await fetch(`${API_URL}/api/v1/metadata/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metadata }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error analyzing metadata:', error);
    throw error;
  }
}

// Parse data export file
export async function parseExport(exportData: any, source: string = 'unknown'): Promise<{
  success: boolean;
  count: number;
  metadata: MetadataPoint[];
}> {
  try {
    const response = await fetch(`${API_URL}/api/v1/parse/export`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ export_data: exportData, source }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error parsing export:', error);
    throw error;
  }
}

// Get market trends
export async function getMarketTrends(): Promise<MarketTrends> {
  try {
    const response = await fetch(`${API_URL}/api/v1/market/trends`);

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching market trends:', error);
    throw error;
  }
}

// Check if backend is available
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(2000), // 2 second timeout
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}

