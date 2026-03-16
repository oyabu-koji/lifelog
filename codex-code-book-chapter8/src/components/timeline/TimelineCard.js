import React from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatDateTime } from '../../utils/formatDateTime.js';

const h = React.createElement;

export function TimelineCard({ item, onPress }) {
  return h(
    Pressable,
    {
      style: styles.timelineCard,
      onPress: () => onPress(item.id),
    },
    h(Image, {
      source: { uri: item.photoUri },
      style: styles.thumbnail,
    }),
    h(
      View,
      { style: styles.cardBody },
      h(Text, { style: styles.dateText }, formatDateTime(item.createdAt)),
      h(
        Text,
        {
          style: item.hasAudio ? styles.audioBadgeOn : styles.audioBadgeOff,
        },
        item.hasAudio ? '音声あり' : '音声なし'
      )
    )
  );
}

const styles = StyleSheet.create({
  timelineCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  thumbnail: {
    width: '100%',
    height: 180,
    backgroundColor: '#e2e8f0',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  dateText: {
    color: '#1f2937',
    fontSize: 13,
  },
  audioBadgeOn: {
    color: '#0f766e',
    fontWeight: '600',
    fontSize: 12,
  },
  audioBadgeOff: {
    color: '#6b7280',
    fontWeight: '600',
    fontSize: 12,
  },
});
