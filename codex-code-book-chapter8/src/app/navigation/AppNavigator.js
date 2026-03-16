import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AddEntryScreen } from '../../screens/AddEntryScreen.js';
import { EntryDetailScreen } from '../../screens/EntryDetailScreen.js';
import { HomeScreen } from '../../screens/HomeScreen.js';
import { MapScreen } from '../../screens/MapScreen.js';
import { ROUTES } from './routes.js';

const Stack = createNativeStackNavigator();
const h = React.createElement;

export function AppNavigator() {
  return h(
    NavigationContainer,
    null,
    h(
      Stack.Navigator,
      {
        initialRouteName: ROUTES.HOME,
        screenOptions: {
          headerTitleAlign: 'center',
        },
      },
      [
        h(Stack.Screen, {
          key: ROUTES.HOME,
          name: ROUTES.HOME,
          component: HomeScreen,
          options: { title: 'タイムライン' },
        }),
        h(Stack.Screen, {
          key: ROUTES.ADD_ENTRY,
          name: ROUTES.ADD_ENTRY,
          component: AddEntryScreen,
          options: { title: '記録を追加' },
        }),
        h(Stack.Screen, {
          key: ROUTES.ENTRY_DETAIL,
          name: ROUTES.ENTRY_DETAIL,
          component: EntryDetailScreen,
          options: { title: '記録詳細' },
        }),
        h(Stack.Screen, {
          key: ROUTES.MAP,
          name: ROUTES.MAP,
          component: MapScreen,
          options: { title: 'Map' },
        }),
      ]
    )
  );
}
