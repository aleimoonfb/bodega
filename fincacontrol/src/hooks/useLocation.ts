import * as Location from 'expo-location';

export interface Coordinates {
  lat: number;
  lon: number;
}

export async function getOneTimeLocation(): Promise<Coordinates | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;

  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 10000,
    });
    return {
      lat: location.coords.latitude,
      lon: location.coords.longitude,
    };
  } catch {
    return null;
  }
}
