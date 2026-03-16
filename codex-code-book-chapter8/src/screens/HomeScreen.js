import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ROUTES } from '../app/navigation/routes.js';
import { useAppServices } from '../app/providers/AppServicesProvider.js';
import { commonStyles } from '../components/common/commonStyles.js';
import { TimelineCard } from '../components/timeline/TimelineCard.js';
import { buildTimelineItems } from '../components/timeline/buildTimelineItems.js';

const h = React.createElement;

export function HomeScreen({ navigation }) {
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
      setErrorMessage('一覧の読み込みに失敗しました。再試行してください。');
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
      h(Text, { style: commonStyles.subText }, '読み込み中...')
    );
  }

  const items = buildTimelineItems(events);

  return h(
    View,
    { style: commonStyles.screen },
    h(Text, { style: commonStyles.heading }, '写真ライフログ'),
    errorMessage
      ? h(Text, { style: commonStyles.dangerText }, errorMessage)
      : null,
    h(
      View,
      { style: styles.topActions },
      h(
        Pressable,
        {
          style: [commonStyles.primaryButton, styles.topButton],
          onPress: () => navigation.navigate(ROUTES.ADD_ENTRY),
        },
        h(Text, { style: commonStyles.primaryButtonText }, '記録を追加')
      ),
      h(
        Pressable,
        {
          style: [commonStyles.secondaryButton, styles.topButton],
          onPress: () => navigation.navigate(ROUTES.MAP),
        },
        h(Text, { style: commonStyles.secondaryButtonText }, 'Mapを見る')
      )
    ),
    loadState === 'error'
      ? h(
          View,
          { style: [commonStyles.card, commonStyles.section] },
          h(
            Pressable,
            {
              style: commonStyles.secondaryButton,
              onPress: fetchScreen,
            },
            h(Text, { style: commonStyles.secondaryButtonText }, '再読み込み')
          )
        )
      : items.length === 0
        ? h(
            View,
            { style: [commonStyles.card, commonStyles.section] },
            h(
              Text,
              { style: commonStyles.subText },
              '記録がまだありません。画面上の「記録を追加」から最初の1件を保存してください。'
            )
          )
        : h(FlatList, {
            data: items,
            keyExtractor: (item) => item.id,
            contentContainerStyle: styles.listContent,
            renderItem: ({ item }) =>
              h(TimelineCard, {
                item,
                onPress: (eventId) =>
                  navigation.navigate(ROUTES.ENTRY_DETAIL, { eventId }),
              }),
          })
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  topButton: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
});
