import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';

const h = React.createElement;

export function PhotoMapMarker({ marker, onPress }) {
  return h(
    Marker,
    {
      coordinate: {
        latitude: marker.latitude,
        longitude: marker.longitude,
      },
      onPress: () => onPress(marker.id),
    },
    h(
      View,
      {
        style: {
          ...styles.markerFrame,
          width: marker.style.width,
          height: marker.style.height,
          borderRadius: marker.style.borderRadius,
          borderWidth: marker.style.borderWidth,
          borderColor: marker.style.borderColor,
        },
      },
      h(Image, {
        source: { uri: marker.photoUri },
        style: styles.markerImage,
      })
    )
  );
}

const styles = StyleSheet.create({
  markerFrame: {
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  markerImage: {
    width: '100%',
    height: '100%',
  },
});
