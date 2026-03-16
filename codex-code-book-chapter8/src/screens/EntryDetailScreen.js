import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Audio } from 'expo-av';
import MapView, { Marker } from 'react-native-maps';
import { useAppServices } from '../app/providers/AppServicesProvider.js';
import { commonStyles } from '../components/common/commonStyles.js';
import { buildEntryDetailModel } from '../utils/buildEntryDetailModel.js';
import { formatDateTime } from '../utils/formatDateTime.js';

const h = React.createElement;

export function EntryDetailScreen({ route }) {
  const { eventId } = route.params;
  const { eventService } = useAppServices();
  const [detail, setDetail] = useState(null);
  const [loadState, setLoadState] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [audioState, setAudioState] = useState('idle');
  const soundRef = useRef(null);

  async function unloadSound() {
    if (soundRef.current) {
      await soundRef.current.unloadAsync();
      soundRef.current = null;
    }
  }

  useEffect(() => {
    return () => {
      unloadSound();
    };
  }, []);

  const fetchScreen = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');

    try {
      const event = await eventService.getEventById(eventId);
      if (!event) {
        setDetail(null);
        setLoadState('not_found');
        return;
      }

      setDetail(buildEntryDetailModel(event));
      setLoadState('ready');
    } catch {
      setDetail(null);
      setLoadState('error');
      setErrorMessage('詳細情報の読み込みに失敗しました。');
    }
  }, [eventId, eventService]);

  useFocusEffect(
    useCallback(() => {
      fetchScreen();
      return undefined;
    }, [fetchScreen])
  );

  async function handleToggleAudio() {
    if (!detail?.audioUri) {
      return;
    }

    try {
      if (audioState === 'playing' && soundRef.current) {
        await soundRef.current.pauseAsync();
        setAudioState('paused');
        return;
      }

      if (soundRef.current) {
        await soundRef.current.playAsync();
        setAudioState('playing');
        return;
      }

      const created = await Audio.Sound.createAsync(
        { uri: detail.audioUri },
        { shouldPlay: true }
      );
      soundRef.current = created.sound;
      setAudioState('playing');
      created.sound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setAudioState('finished');
        }
      });
    } catch {
      setErrorMessage('音声の再生に失敗しました。');
      setAudioState('error');
    }
  }

  if (loadState === 'loading') {
    return h(
      View,
      { style: [commonStyles.screen, styles.center] },
      h(ActivityIndicator, { size: 'large', color: '#0f766e' }),
      h(Text, { style: commonStyles.subText }, '読み込み中...')
    );
  }

  if (loadState === 'error') {
    return h(
      View,
      { style: commonStyles.screen },
      h(Text, { style: commonStyles.heading }, '記録詳細'),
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

  if (loadState === 'not_found' || !detail) {
    return h(
      View,
      { style: commonStyles.screen },
      h(Text, { style: commonStyles.heading }, '記録詳細'),
      h(Text, { style: commonStyles.subText }, '記録が見つかりませんでした。')
    );
  }

  return h(
    ScrollView,
    { contentContainerStyle: commonStyles.screen },
    h(Text, { style: commonStyles.heading }, '記録詳細'),
    errorMessage ? h(Text, { style: commonStyles.dangerText }, errorMessage) : null,
    h(Image, { source: { uri: detail.photoUri }, style: styles.heroImage }),
    h(
      View,
      { style: [commonStyles.card, commonStyles.section] },
      h(Text, { style: styles.metaLabel }, '日時'),
      h(Text, { style: styles.metaValue }, formatDateTime(detail.createdAt)),
      h(Text, { style: [styles.metaLabel, styles.metaSpacing] }, '場所'),
      h(Text, { style: styles.metaValue }, detail.locationText)
    ),
    detail.showAudioPlayer
      ? h(
          Pressable,
          {
            style: [commonStyles.primaryButton, commonStyles.section],
            onPress: handleToggleAudio,
          },
          h(
            Text,
            { style: commonStyles.primaryButtonText },
            audioState === 'playing' ? '音声を一時停止' : '音声を再生'
          )
        )
      : h(
          Text,
          { style: [commonStyles.subText, commonStyles.section] },
          '音声は添付されていません。'
        ),
    detail.showMapPreview
      ? h(
          View,
          { style: [commonStyles.section, styles.mapWrapper] },
          h(
            MapView,
            {
              style: styles.map,
              initialRegion: {
                latitude: detail.latitude,
                longitude: detail.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              },
            },
            [
              h(Marker, {
                key: detail.id,
                coordinate: {
                  latitude: detail.latitude,
                  longitude: detail.longitude,
                },
              }),
            ]
          )
        )
      : null
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  heroImage: {
    width: '100%',
    height: 280,
    borderRadius: 14,
    backgroundColor: '#e2e8f0',
  },
  metaLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
  },
  metaValue: {
    color: '#111827',
    fontSize: 15,
    marginTop: 4,
  },
  metaSpacing: {
    marginTop: 10,
  },
  mapWrapper: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: 220,
  },
});
