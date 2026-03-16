import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import MapView from 'react-native-maps';
import { ROUTES } from '../app/navigation/routes.js';
import { useAppServices } from '../app/providers/AppServicesProvider.js';
import { commonStyles } from '../components/common/commonStyles.js';
import { buildMapMarkers } from '../components/map/buildMapMarkers.js';
import { PhotoMapMarker } from '../components/map/PhotoMapMarker.js';

const h = React.createElement;

export function MapScreen({ navigation }) {
  const { eventService } = useAppServices();
  const [events, setEvents] = useState([]);
  const [loadState, setLoadState] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchScreen = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');

    try {
      const nextEvents = await eventService.listEvents();
      setEvents(nextEvents);
      setLoadState('ready');
    } catch {
      setEvents([]);
      setErrorMessage('Map情報の読み込みに失敗しました。');
      setLoadState('error');
    }
  }, [eventService]);

  useFocusEffect(
    useCallback(() => {
      fetchScreen();
      return undefined;
    }, [fetchScreen])
  );

  if (loadState === 'loading') {
    return h(
      View,
      { style: [commonStyles.screen, styles.center] },
      h(ActivityIndicator, { size: 'large', color: '#0f766e' }),
      h(Text, { style: commonStyles.subText }, 'Mapを読み込み中...')
    );
  }

  const markers = buildMapMarkers(events);

  if (loadState === 'error') {
    return h(
      View,
      { style: commonStyles.screen },
      h(Text, { style: commonStyles.heading }, 'Map'),
      h(Text, { style: commonStyles.dangerText }, errorMessage),
      h(
        Pressable,
        {
          style: [commonStyles.secondaryButton, commonStyles.section],
          onPress: fetchScreen,
        },
        h(Text, { style: commonStyles.secondaryButtonText }, '再読み込み')
      )
    );
  }

  if (markers.length === 0) {
    return h(
      View,
      { style: commonStyles.screen },
      h(Text, { style: commonStyles.heading }, 'Map'),
      h(
        View,
        { style: [commonStyles.card, commonStyles.section] },
        h(
          Text,
          { style: commonStyles.subText },
          '位置情報付きの記録はまだありません。'
        )
      )
    );
  }

  const firstMarker = markers[0];

  return h(
    View,
    { style: commonStyles.screen },
    h(Text, { style: commonStyles.heading }, 'Map'),
    h(
      MapView,
      {
        style: styles.map,
        initialRegion: {
          latitude: firstMarker.latitude,
          longitude: firstMarker.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        },
      },
      markers.map((marker) =>
        h(PhotoMapMarker, {
          key: marker.id,
          marker,
          onPress: (eventId) =>
            navigation.navigate(ROUTES.ENTRY_DETAIL, { eventId }),
        })
      )
    )
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  map: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
});
