import { prisma } from "./prisma";

export interface ShippingCalculationInput {
  weight?: number; // in kg
  volume?: number; // in m³
  isFragile: boolean;
  quantity?: number; // quantity of items (for wholesale pricing)
  price?: number; // unit price of the item
}

export interface ShippingCost {
  weightBased: number;
  volumeBased: number;
  distanceBased: number;
  total: number;
}

/**
 * Calculate shipping cost based on product metrics and delivery settings
 * Uses the highest calculated cost among weight, volume, distance-based pricing, and value-based minimum
 */
export async function calculateShippingCost(
  items: ShippingCalculationInput[]
): Promise<number> {
  try {
    // Fetch delivery settings
    const deliverySettings = await prisma.deliverySettings.findFirst();
    
    // Aggregate metrics from all items
    let totalWeight = 0;
    let totalVolume = 0;
    let hasFragileItem = false;
    let totalQuantity = 0;
    let totalOrderValue = 0;

    items.forEach((item) => {
      const quantity = item.quantity || 1;
      totalQuantity += quantity;
      if (item.weight) totalWeight += item.weight * quantity;
      if (item.volume) totalVolume += item.volume * quantity;
      if (item.isFragile) hasFragileItem = true;
      if (item.price) totalOrderValue += item.price * quantity;
    });

    // Calculate value-based minimum fee
    const valueBasedFee = calculateValueBasedFee(totalOrderValue);

    if (!deliverySettings) {
      // If no delivery settings, use value-based fee or default
      const globalSettings = await prisma.globalSettings.findFirst();
      const defaultCost = globalSettings?.defaultTransportCost || 200;
      return Math.max(valueBasedFee, defaultCost);
    }

    const costs = calculateAllCosts(
      totalWeight,
      totalVolume,
      hasFragileItem,
      deliverySettings
    );

    // Return the maximum cost among all methods (most conservative estimate)
    return Math.max(
      costs.weightBased, 
      costs.volumeBased, 
      costs.distanceBased,
      valueBasedFee
    );
  } catch (error) {
    console.error("Error calculating shipping cost:", error);
    // Fallback to default transport cost on error
    const globalSettings = await prisma.globalSettings.findFirst();
    return globalSettings?.defaultTransportCost || 200;
  }
}

/**
 * Calculate all three types of shipping costs
 */
function calculateAllCosts(
  weight: number,
  volume: number,
  isFragile: boolean,
  settings: any
): ShippingCost {
  // Weight-based pricing
  const weightCost = calculateWeightBasedCost(weight, isFragile, settings);

  // Volume-based pricing
  const volumeCost = calculateVolumeBasedCost(volume, isFragile, settings);

  // Distance-based pricing (using base distance as default)
  const distanceCost = calculateDistanceBasedCost(
    settings.distanceBaseDistance,
    isFragile,
    settings
  );

  return {
    weightBased: weightCost,
    volumeBased: volumeCost,
    distanceBased: distanceCost,
    total: Math.max(weightCost, volumeCost, distanceCost),
  };
}

/**
 * Calculate weight-based shipping cost
 */
function calculateWeightBasedCost(
  weight: number,
  isFragile: boolean,
  settings: any
): number {
  if (weight === 0) return 0;

  let cost = settings.weightBaseFee;

  // Add cost for weight exceeding base weight
  if (weight > settings.weightBaseWeight) {
    const additionalWeight = weight - settings.weightBaseWeight;
    cost += additionalWeight * settings.weightAdditionalKgCost;
  }

  // Apply fragile multiplier if applicable
  if (isFragile) {
    cost *= settings.weightFragileMultiplier;
  }

  return Math.round(cost * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate volume-based shipping cost
 */
function calculateVolumeBasedCost(
  volume: number,
  isFragile: boolean,
  settings: any
): number {
  if (volume === 0) return 0;

  let cost = settings.volumeBaseFee;

  // Add cost for volume exceeding base volume
  if (volume > settings.volumeBaseVolume) {
    const additionalVolume = volume - settings.volumeBaseVolume;
    cost += additionalVolume * settings.volumeAdditionalM3Cost;
  }

  // Apply fragile multiplier if applicable
  if (isFragile) {
    cost *= settings.volumeFragileMultiplier;
  }

  return Math.round(cost * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate distance-based shipping cost
 */
function calculateDistanceBasedCost(
  distance: number,
  isFragile: boolean,
  settings: any
): number {
  if (distance === 0) return 0;

  let cost = settings.distanceBaseFee;

  // Add cost for distance exceeding base distance
  if (distance > settings.distanceBaseDistance) {
    const additionalDistance = distance - settings.distanceBaseDistance;
    cost += additionalDistance * settings.distanceAdditionalKmCost;
  }

  // Apply fragile multiplier if applicable
  if (isFragile) {
    cost *= settings.distanceFragileMultiplier;
  }

  return Math.round(cost * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate minimum delivery fee based on order value
 * For high-value wholesale orders, delivery fees should be proportional to the order value
 */
function calculateValueBasedFee(orderValue: number): number {
  if (orderValue === 0) return 0;

  // Tiered value-based delivery fees for wholesale orders
  if (orderValue >= 500000) {
    // Orders >= 500k: 2% of order value (min 10,000)
    return Math.max(10000, orderValue * 0.02);
  } else if (orderValue >= 300000) {
    // Orders >= 300k: 2.5% of order value (min 7,500)
    return Math.max(7500, orderValue * 0.025);
  } else if (orderValue >= 150000) {
    // Orders >= 150k: 3% of order value (min 4,500)
    return Math.max(4500, orderValue * 0.03);
  } else if (orderValue >= 75000) {
    // Orders >= 75k: 3.5% of order value (min 2,500)
    return Math.max(2500, orderValue * 0.035);
  } else if (orderValue >= 30000) {
    // Orders >= 30k: 4% of order value (min 1,200)
    return Math.max(1200, orderValue * 0.04);
  } else if (orderValue >= 10000) {
    // Orders >= 10k: 5% of order value (min 500)
    return Math.max(500, orderValue * 0.05);
  } else {
    // Small orders: flat minimum fee
    return 200;
  }
}
