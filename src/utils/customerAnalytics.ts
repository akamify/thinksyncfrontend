// Business Logic for RFM Segmentation, Churn, LTV, and Filtering

import { CustomerProfile, Order } from '@/data/customerData';

export interface FilterCriteria {
  q?: string;
  category?: string;
  product_sku?: string;
  state?: string;
  city?: string;
  country?: string;
  timeframe_start?: string;
  timeframe_end?: string;
  min_spent?: number;
  max_spent?: number;
  purchase_count_min?: number;
  purchase_count_max?: number;
  high_price_flag?: { priceAbove: number };
  cart_abandoned?: boolean;
  whatsapp_optin?: boolean;
  tags?: string[];
  rfm_segment?: string;
  churn_min?: number;
  churn_max?: number;
  sort_by?: 'revenue' | 'orders' | 'last_order' | 'name';
  sort_dir?: 'asc' | 'desc';
  top?: number;
}

export interface RFMScores {
  recencyScore: number;
  frequencyScore: number;
  monetaryScore: number;
  rfmScore: number;
}

// Calculate RFM Scores
export const calculateRFMScores = (customers: CustomerProfile[]): Map<string, RFMScores> => {
  const maxFrequency = Math.max(...customers.map(c => c.rfm_frequency));
  const maxMonetary = Math.max(...customers.map(c => c.rfm_monetary));
  
  const scoresMap = new Map<string, RFMScores>();
  
  customers.forEach(customer => {
    const recencyScore = Math.max(0, Math.min(1, 1 - (customer.rfm_recency / 365)));
    const frequencyScore = Math.max(0, Math.min(1, Math.log(1 + customer.rfm_frequency) / Math.log(1 + maxFrequency)));
    const monetaryScore = Math.max(0, Math.min(1, Math.log(1 + customer.rfm_monetary) / Math.log(1 + maxMonetary)));
    const rfmScore = 0.4 * recencyScore + 0.3 * frequencyScore + 0.3 * monetaryScore;
    
    scoresMap.set(customer.customer_id, {
      recencyScore,
      frequencyScore,
      monetaryScore,
      rfmScore
    });
  });
  
  return scoresMap;
};

// Determine RFM Segment
export const getRFMSegment = (rfmScore: number): string => {
  if (rfmScore >= 0.8) return 'Champions';
  if (rfmScore >= 0.6) return 'Promising';
  if (rfmScore >= 0.4) return 'Occasional';
  if (rfmScore >= 0.2) return 'At Risk';
  return 'Churned';
};

// Calculate Churn Probability
export const calculateChurnProbability = (customer: CustomerProfile, rfmScore: number): number => {
  const recencyFactor = Math.min(customer.rfm_recency / 365, 1);
  const churnProb = (1 - rfmScore) * 0.7 + recencyFactor * 0.3;
  return Math.max(0, Math.min(1, churnProb));
};

// Calculate Propensity to Buy
export const calculatePropensityToBuy = (
  frequencyScore: number,
  monetaryScore: number,
  churnProbability: number
): number => {
  return 0.5 * frequencyScore + 0.3 * monetaryScore + 0.2 * (1 - churnProbability);
};

// Calculate Customer LTV
export const calculateLTV = (
  averageOrderValue: number,
  frequency: number,
  expectedRetentionYears: number = 3
): number => {
  return averageOrderValue * frequency * expectedRetentionYears;
};

// Filter orders by timeframe
const filterOrdersByTimeframe = (
  orders: Order[],
  timeframeStart?: string,
  timeframeEnd?: string
): Order[] => {
  if (!timeframeStart && !timeframeEnd) return orders;
  
  return orders.filter(order => {
    const orderDate = new Date(order.order_date);
    if (timeframeStart && orderDate < new Date(timeframeStart)) return false;
    if (timeframeEnd && orderDate > new Date(timeframeEnd)) return false;
    return true;
  });
};

// Apply filters to customers
export const applyFilters = (
  customers: CustomerProfile[],
  filters: FilterCriteria
): CustomerProfile[] => {
  let filtered = [...customers];
  
  // Text search
  if (filters.q) {
    const query = filters.q.toLowerCase();
    filtered = filtered.filter(c => 
      c.full_name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone_number.includes(query)
    );
  }
  
  // Category filter
  if (filters.category) {
    filtered = filtered.filter(c => {
      const relevantOrders = filterOrdersByTimeframe(
        c.orders,
        filters.timeframe_start,
        filters.timeframe_end
      );
      return relevantOrders.some(o => o.category === filters.category);
    });
  }
  
  // Product SKU filter
  if (filters.product_sku) {
    filtered = filtered.filter(c => {
      const relevantOrders = filterOrdersByTimeframe(
        c.orders,
        filters.timeframe_start,
        filters.timeframe_end
      );
      return relevantOrders.some(o => o.product_sku === filters.product_sku);
    });
  }
  
  // Location filters
  if (filters.state) {
    filtered = filtered.filter(c => 
      c.addresses.some(a => a.state === filters.state)
    );
  }
  
  if (filters.city) {
    filtered = filtered.filter(c => 
      c.addresses.some(a => a.city === filters.city)
    );
  }
  
  if (filters.country) {
    filtered = filtered.filter(c => 
      c.addresses.some(a => a.country === filters.country)
    );
  }
  
  // Spending filters
  if (filters.min_spent !== undefined) {
    if (filters.timeframe_start || filters.timeframe_end) {
      filtered = filtered.filter(c => {
        const relevantOrders = filterOrdersByTimeframe(
          c.orders,
          filters.timeframe_start,
          filters.timeframe_end
        );
        const totalSpent = relevantOrders.reduce((sum, o) => sum + o.order_value, 0);
        return totalSpent >= filters.min_spent!;
      });
    } else {
      filtered = filtered.filter(c => c.total_spent >= filters.min_spent!);
    }
  }
  
  if (filters.max_spent !== undefined) {
    if (filters.timeframe_start || filters.timeframe_end) {
      filtered = filtered.filter(c => {
        const relevantOrders = filterOrdersByTimeframe(
          c.orders,
          filters.timeframe_start,
          filters.timeframe_end
        );
        const totalSpent = relevantOrders.reduce((sum, o) => sum + o.order_value, 0);
        return totalSpent <= filters.max_spent!;
      });
    } else {
      filtered = filtered.filter(c => c.total_spent <= filters.max_spent!);
    }
  }
  
  // Purchase count filters
  if (filters.purchase_count_min !== undefined) {
    if (filters.timeframe_start || filters.timeframe_end) {
      filtered = filtered.filter(c => {
        const relevantOrders = filterOrdersByTimeframe(
          c.orders,
          filters.timeframe_start,
          filters.timeframe_end
        );
        return relevantOrders.length >= filters.purchase_count_min!;
      });
    } else {
      filtered = filtered.filter(c => c.total_orders >= filters.purchase_count_min!);
    }
  }
  
  if (filters.purchase_count_max !== undefined) {
    if (filters.timeframe_start || filters.timeframe_end) {
      filtered = filtered.filter(c => {
        const relevantOrders = filterOrdersByTimeframe(
          c.orders,
          filters.timeframe_start,
          filters.timeframe_end
        );
        return relevantOrders.length <= filters.purchase_count_max!;
      });
    } else {
      filtered = filtered.filter(c => c.total_orders <= filters.purchase_count_max!);
    }
  }
  
  // High price flag
  if (filters.high_price_flag) {
    filtered = filtered.filter(c => {
      const relevantOrders = filterOrdersByTimeframe(
        c.orders,
        filters.timeframe_start,
        filters.timeframe_end
      );
      return relevantOrders.some(o => o.order_value > filters.high_price_flag!.priceAbove);
    });
  }
  
  // Cart abandoned
  if (filters.cart_abandoned !== undefined) {
    filtered = filtered.filter(c => c.cart_abandoned === filters.cart_abandoned);
  }
  
  // WhatsApp opt-in
  if (filters.whatsapp_optin !== undefined) {
    filtered = filtered.filter(c => c.whatsapp_optin === filters.whatsapp_optin);
  }
  
  // Tags filter
  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter(c => 
      filters.tags!.some(tag => c.customer_tags.includes(tag))
    );
  }
  
  // RFM segment
  if (filters.rfm_segment) {
    filtered = filtered.filter(c => c.rfm_segment === filters.rfm_segment);
  }
  
  // Churn probability range
  if (filters.churn_min !== undefined) {
    filtered = filtered.filter(c => c.churn_probability >= filters.churn_min!);
  }
  
  if (filters.churn_max !== undefined) {
    filtered = filtered.filter(c => c.churn_probability <= filters.churn_max!);
  }
  
  // Sorting
  if (filters.sort_by) {
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (filters.sort_by) {
        case 'revenue':
          if (filters.timeframe_start || filters.timeframe_end) {
            aValue = filterOrdersByTimeframe(a.orders, filters.timeframe_start, filters.timeframe_end)
              .reduce((sum, o) => sum + o.order_value, 0);
            bValue = filterOrdersByTimeframe(b.orders, filters.timeframe_start, filters.timeframe_end)
              .reduce((sum, o) => sum + o.order_value, 0);
          } else {
            aValue = a.total_spent;
            bValue = b.total_spent;
          }
          break;
        case 'orders':
          if (filters.timeframe_start || filters.timeframe_end) {
            aValue = filterOrdersByTimeframe(a.orders, filters.timeframe_start, filters.timeframe_end).length;
            bValue = filterOrdersByTimeframe(b.orders, filters.timeframe_start, filters.timeframe_end).length;
          } else {
            aValue = a.total_orders;
            bValue = b.total_orders;
          }
          break;
        case 'last_order':
          aValue = new Date(a.last_order_date).getTime();
          bValue = new Date(b.last_order_date).getTime();
          break;
        case 'name':
          aValue = a.full_name;
          bValue = b.full_name;
          break;
        default:
          return 0;
      }
      
      if (filters.sort_dir === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }
  
  // Top N
  if (filters.top) {
    filtered = filtered.slice(0, filters.top);
  }
  
  return filtered;
};

// Calculate 90th percentile for high-price buyers
export const calculate90thPercentile = (orders: Order[]): number => {
  if (orders.length === 0) return 0;
  
  const sortedValues = orders.map(o => o.order_value).sort((a, b) => a - b);
  const index = Math.floor(sortedValues.length * 0.9);
  return sortedValues[index];
};

// Preset filter configurations
export const filterPresets = {
  top100Electronics12Months: (): FilterCriteria => ({
    category: 'Electronics',
    timeframe_start: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    sort_by: 'revenue',
    sort_dir: 'desc',
    top: 100
  }),
  
  top10UttarPradesh1Month: (): FilterCriteria => ({
    state: 'Uttar Pradesh',
    timeframe_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    sort_by: 'revenue',
    sort_dir: 'desc',
    top: 10
  }),
  
  cartAbandonedWhatsAppOptIn: (): FilterCriteria => ({
    cart_abandoned: true,
    whatsapp_optin: true
  }),
  
  highChurnRisk: (): FilterCriteria => ({
    churn_min: 0.6,
    sort_by: 'revenue',
    sort_dir: 'desc'
  })
};
