import * as Location from 'expo-location';
import { Location as LocationType } from '../types';

export class LocationService {
  static async getCurrentLocation(): Promise<LocationType> {
    try {
      // Request permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission not granted');
      }

      // Get current position
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Reverse geocode to get address (not available on web without a
      // geocoding API key, so fall back to coordinates only)
      let address: Location.LocationGeocodedAddress[] = [];
      try {
        address = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch (geocodeError) {
        console.warn('Reverse geocoding unavailable:', geocodeError);
      }

      const addressInfo: Partial<Location.LocationGeocodedAddress> = address[0] || {};
      
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: `${addressInfo.street || ''} ${addressInfo.streetNumber || ''}`.trim(),
        city: addressInfo.city || '',
        country: addressInfo.country || '',
      };
    } catch (error) {
      console.error('Error getting location:', error);
      throw error;
    }
  }

  static async getNearbyTournaments(
    userLocation: LocationType,
    radiusKm: number = 50
  ): Promise<any[]> {
    try {
      // This would typically call your backend API
      // For now, return mock data
      return [
        {
          id: '1',
          tournamentName: 'Local Championship',
          distance: 5.2,
          location: {
            latitude: userLocation.latitude + 0.01,
            longitude: userLocation.longitude + 0.01,
            address: '123 Main St',
            city: userLocation.city,
            country: userLocation.country,
          },
        },
        {
          id: '2',
          tournamentName: 'Weekend League',
          distance: 12.8,
          location: {
            latitude: userLocation.latitude - 0.02,
            longitude: userLocation.longitude + 0.02,
            address: '456 Oak Ave',
            city: userLocation.city,
            country: userLocation.country,
          },
        },
      ];
    } catch (error) {
      console.error('Error getting nearby tournaments:', error);
      throw error;
    }
  }

  static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    return distance;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
