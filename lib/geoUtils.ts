// Haversine formula to calculate distance in km between two lat/lng coordinates
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI/180);
}

export function filterDriversWithinRadius(drivers: any[], pickupLat: number, pickupLng: number, radiusKm: number = 30) {
  return drivers.filter(driver => {
    if (!driver.lastLocation?.latitude || !driver.lastLocation?.longitude) return false;
    const dist = calculateDistanceKm(
      pickupLat, pickupLng, 
      driver.lastLocation.latitude, driver.lastLocation.longitude
    );
    // Attach distance for sorting later
    driver.distanceToPickup = dist;
    return dist <= radiusKm;
  });
}

// Fraud detection: check if speed between two points is impossible (e.g. > 180km/h)
export function calculateSpeedKmh(lat1: number, lon1: number, time1Ms: number, lat2: number, lon2: number, time2Ms: number): number {
  const distKm = calculateDistanceKm(lat1, lon1, lat2, lon2);
  const timeDiffHours = Math.abs(time2Ms - time1Ms) / (1000 * 60 * 60);
  
  if (timeDiffHours === 0) return 0;
  return distKm / timeDiffHours;
}
