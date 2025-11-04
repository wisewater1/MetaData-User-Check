import { MetadataPoint } from '../types/metadata';

const DATA_VALUES: Record<string, {
  value: number;
  category: string;
}> = {
  location: { value: 2.50, category: 'Location' },
  device_platform: { value: 0.50, category: 'Device' },
  device_userAgent: { value: 0.75, category: 'Device' },
  device_screenResolution: { value: 0.30, category: 'Device' },
  device_timezone: { value: 0.40, category: 'Device' },
  page_view: { value: 0.10, category: 'Behavior' },
  referrer: { value: 0.25, category: 'Behavior' },
  connection: { value: 0.60, category: 'Network' },
  behavior: { value: 1.20, category: 'Behavior' },
};

export function calculateValue(metadata: MetadataPoint[]): {
  monthlyValue: number;
  yearlyValue: number;
} {
  if (!metadata || !Array.isArray(metadata) || metadata.length === 0) {
    return { monthlyValue: 0, yearlyValue: 0 };
  }

  const valueMap = new Map<string, number>();
  
  try {
    metadata.forEach((point) => {
      // Validate point structure
      if (!point || typeof point !== 'object' || !point.type || !point.category) {
        return; // Skip invalid points
      }

      const key = point.type;
      let dataValue = DATA_VALUES[key];
      
      // Fallback to category-based value
      if (!dataValue) {
        // Try to find by category
        const categoryKey = Object.keys(DATA_VALUES).find(k => 
          DATA_VALUES[k].category.toLowerCase() === point.category.toLowerCase()
        );
        dataValue = categoryKey ? DATA_VALUES[categoryKey] : undefined;
      }
      
      // Default value if nothing found
      const value = dataValue?.value || 0.10;
      
      // Validate value is a number
      if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
        if (!valueMap.has(key)) {
          valueMap.set(key, value);
        }
      }
    });
    
    const monthlyValue = Array.from(valueMap.values()).reduce((sum, val) => {
      const numVal = typeof val === 'number' && !isNaN(val) && isFinite(val) ? val : 0;
      return sum + numVal;
    }, 0);
    
    // Ensure values are valid numbers
    const validMonthly = isNaN(monthlyValue) || !isFinite(monthlyValue) ? 0 : monthlyValue;
    const validYearly = validMonthly * 12;
    
    return {
      monthlyValue: validMonthly,
      yearlyValue: isNaN(validYearly) || !isFinite(validYearly) ? 0 : validYearly,
    };
  } catch (error) {
    console.error('Error calculating value:', error);
    return { monthlyValue: 0, yearlyValue: 0 };
  }
}

export function formatCurrency(amount: number): string {
  try {
    // Validate amount
    const validAmount = typeof amount === 'number' && !isNaN(amount) && isFinite(amount) 
      ? amount 
      : 0;
    
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(validAmount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    return '$0.00';
  }
}

