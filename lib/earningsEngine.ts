export interface TripPricing {
  baseFare: number;
  pricePerKm: number;
  extraKmPrice?: number;
  minimumFare: number;
  commissionValue: number;
  commissionType: 'percentage' | 'fixed';
}

export interface ZoneConfig {
  zoneType: string;
  multiplier: number;
}

export interface TripData {
  distanceKm: number;
  durationMin: number;
  zones?: string[]; // e.g., ['airport', 'city_center']
  isPeakHour?: boolean;
  isNight?: boolean;
}

export interface GlobalSettings {
  normalMultiplier: number;
  peakMultiplier: number;
  nightMultiplier: number;
  taxRate: number;
  appCharges: number;
  zoneMultipliers?: ZoneConfig[];
}

export function calculateTripEarnings(
  trip: TripData, 
  pricing: TripPricing, 
  settings: GlobalSettings
) {
  // 1. Calculate Base Distance Fare
  let distanceFare = trip.distanceKm * pricing.pricePerKm;

  // 2. Apply Time Multipliers
  let timeMultiplier = settings.normalMultiplier || 1;
  if (trip.isPeakHour) timeMultiplier = settings.peakMultiplier || 1.25;
  else if (trip.isNight) timeMultiplier = settings.nightMultiplier || 1.15;
  
  // 3. Apply Zone Multipliers
  let zoneMultiplier = 1;
  if (trip.zones && trip.zones.length > 0 && settings.zoneMultipliers) {
    // For simplicity, take the highest multiplier if multiple zones overlap
    const applicableZones = settings.zoneMultipliers.filter(z => trip.zones!.includes(z.zoneType));
    if (applicableZones.length > 0) {
      zoneMultiplier = Math.max(...applicableZones.map(z => z.multiplier));
    }
  }

  // 4. Calculate Subtotal Fare
  let subtotal = pricing.baseFare + (distanceFare * timeMultiplier * zoneMultiplier);
  
  // 5. Enforce Minimum Fare
  if (subtotal < pricing.minimumFare) {
    subtotal = pricing.minimumFare;
  }

  // 6. Add fixed app charges & tax
  const taxAmount = subtotal * (settings.taxRate || 0);
  const totalCustomerFare = subtotal + (settings.appCharges || 0) + taxAmount;

  // 7. Calculate Commission
  let commissionAmount = 0;
  if (pricing.commissionType === 'percentage') {
    commissionAmount = subtotal * (pricing.commissionValue / 100);
  } else {
    commissionAmount = pricing.commissionValue;
  }

  // 8. Driver Earnings (Subtotal minus commission. Driver does not keep App Charges or Platform Tax usually, depending on local law)
  const driverEarnings = subtotal - commissionAmount;

  return {
    baseFare: pricing.baseFare,
    distanceFare,
    timeMultiplier,
    zoneMultiplier,
    subtotalFare: subtotal,
    taxAmount,
    appCharges: settings.appCharges || 0,
    totalCustomerFare,
    platformCommission: commissionAmount,
    driverEarnings,
    platformTotalRevenue: commissionAmount + (settings.appCharges || 0)
  };
}
