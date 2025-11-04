// Calculate the value of metadata to companies

import { MetadataPoint } from './metadataCollector';

export interface DataValue {
  category: string;
  dataType: string;
  estimatedValue: number; // in USD per month
  buyers: string[];
  useCases: string[];
  demandLevel: 'low' | 'medium' | 'high' | 'premium';
}

export interface TotalValue {
  monthlyValue: number;
  yearlyValue: number;
  breakdown: DataValue[];
  topBuyers: string[];
}

// Market rates for different data types (estimated monthly value per user)
const DATA_VALUES: Record<string, Omit<DataValue, 'dataType'>> = {
  location: {
    category: 'Location',
    estimatedValue: 2.50,
    buyers: ['Location-Based Ad Networks', 'Retail Analytics', 'Insurance Companies', 'Real Estate Platforms'],
    useCases: ['Targeted Advertising', 'Risk Assessment', 'Market Research', 'Location Intelligence'],
    demandLevel: 'high',
  },
  device_platform: {
    category: 'Device',
    estimatedValue: 0.50,
    buyers: ['Ad Tech Companies', 'Device Manufacturers', 'Software Companies'],
    useCases: ['Device Optimization', 'Ad Targeting', 'Market Research'],
    demandLevel: 'medium',
  },
  device_userAgent: {
    category: 'Device',
    estimatedValue: 0.75,
    buyers: ['Ad Networks', 'Analytics Companies', 'Security Firms'],
    useCases: ['Browser Fingerprinting', 'Fraud Detection', 'Ad Targeting'],
    demandLevel: 'high',
  },
  device_screenResolution: {
    category: 'Device',
    estimatedValue: 0.30,
    buyers: ['Ad Networks', 'UI/UX Companies', 'Game Developers'],
    useCases: ['Ad Optimization', 'UI Testing', 'Device Analytics'],
    demandLevel: 'low',
  },
  device_timezone: {
    category: 'Device',
    estimatedValue: 0.40,
    buyers: ['Scheduling Apps', 'Time-Sensitive Services', 'Global Companies'],
    useCases: ['Time-Based Targeting', 'Scheduling Optimization', 'Market Analysis'],
    demandLevel: 'medium',
  },
  page_view: {
    category: 'Behavior',
    estimatedValue: 0.10,
    buyers: ['Content Platforms', 'Analytics Services', 'Publishers'],
    useCases: ['Content Recommendations', 'Traffic Analysis', 'SEO Optimization'],
    demandLevel: 'low',
  },
  referrer: {
    category: 'Behavior',
    estimatedValue: 0.25,
    buyers: ['Marketing Agencies', 'SEO Companies', 'Content Platforms'],
    useCases: ['Traffic Attribution', 'Marketing ROI', 'Content Strategy'],
    demandLevel: 'medium',
  },
  connection: {
    category: 'Network',
    estimatedValue: 0.60,
    buyers: ['CDN Providers', 'Streaming Services', 'Telecom Companies'],
    useCases: ['Bandwidth Optimization', 'Quality of Service', 'Network Planning'],
    demandLevel: 'medium',
  },
  behavior: {
    category: 'Behavior',
    estimatedValue: 1.20,
    buyers: ['Behavioral Analytics', 'E-commerce Platforms', 'Personalization Engines'],
    useCases: ['User Profiling', 'Recommendation Systems', 'Conversion Optimization'],
    demandLevel: 'high',
  },
};

export function calculateMetadataValue(metadata: MetadataPoint[]): TotalValue {
  const valueMap = new Map<string, DataValue>();
  const buyerSet = new Set<string>();

  // Group metadata by type and calculate values
  metadata.forEach((point) => {
    const key = point.type;
    const dataValue = DATA_VALUES[key] || DATA_VALUES[point.category] || {
      category: point.category,
      estimatedValue: 0.10,
      buyers: ['General Data Brokers'],
      useCases: ['General Analytics'],
      demandLevel: 'low' as const,
    };

    if (!valueMap.has(key)) {
      valueMap.set(key, {
        ...dataValue,
        dataType: point.type,
      });
    }

    // Collect all buyers
    dataValue.buyers.forEach(buyer => buyerSet.add(buyer));
  });

  const breakdown = Array.from(valueMap.values());
  
  // Calculate total monthly value
  const monthlyValue = breakdown.reduce((sum, item) => sum + item.estimatedValue, 0);
  
  // Get top buyers (most frequently mentioned)
  const buyerCounts = new Map<string, number>();
  breakdown.forEach(item => {
    item.buyers.forEach(buyer => {
      buyerCounts.set(buyer, (buyerCounts.get(buyer) || 0) + 1);
    });
  });
  
  const topBuyers = Array.from(buyerCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([buyer]) => buyer);

  return {
    monthlyValue,
    yearlyValue: monthlyValue * 12,
    breakdown: breakdown.sort((a, b) => b.estimatedValue - a.estimatedValue),
    topBuyers,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getDemandLevelColor(level: DataValue['demandLevel']): string {
  switch (level) {
    case 'premium':
      return '#10b981'; // green
    case 'high':
      return '#3b82f6'; // blue
    case 'medium':
      return '#f59e0b'; // amber
    case 'low':
      return '#6b7280'; // gray
    default:
      return '#6b7280';
  }
}

