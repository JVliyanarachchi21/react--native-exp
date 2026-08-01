import * as Location from 'expo-location';

// National Hospital, Colombo Coordinates
const NATIONAL_HOS_COORDS = { lat: 6.9197, lng: 79.8686 };

// Calculate distance using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) *
    Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in meters
}

export const locationService = {
  // Requests location permission and returns current distance status
  checkArrivalStatus: async (): Promise<{ success: boolean; distance: number; onSite: boolean; error?: string }> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return { success: false, distance: 9999, onSite: false, error: 'Location permission denied.' };
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const dist = calculateDistance(
        location.coords.latitude,
        location.coords.longitude,
        NATIONAL_HOS_COORDS.lat,
        NATIONAL_HOS_COORDS.lng
      );

      return {
        success: true,
        distance: Math.round(dist),
        onSite: dist <= 100, // 100 meters geofence threshold
      };
    } catch (err: any) {
      return { success: false, distance: 9999, onSite: false, error: err.message };
    }
  },
};
