function toAddressText(address) {
  if (!address) {
    return undefined;
  }

  const parts = [
    address.name,
    address.street,
    address.city,
    address.region,
    address.country,
  ].filter(Boolean);

  if (parts.length === 0) {
    return undefined;
  }

  return parts.join(', ');
}

export class LocationService {
  constructor({ locationApi } = {}) {
    this.locationApi = locationApi;
  }

  async getCurrentLocation() {
    const permission =
      await this.locationApi.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      throw new Error('LOCATION_PERMISSION_DENIED');
    }

    const position = await this.locationApi.getCurrentPositionAsync({
      accuracy: this.locationApi.Accuracy.Balanced,
    });

    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    let addressText;
    try {
      const addresses = await this.locationApi.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      addressText = toAddressText(addresses[0]);
    } catch {
      addressText = undefined;
    }

    return { latitude, longitude, addressText };
  }
}
