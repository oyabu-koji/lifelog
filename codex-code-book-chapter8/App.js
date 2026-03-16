import React from 'react';
import { AppNavigator } from './src/app/navigation/AppNavigator.js';
import { AppServicesProvider } from './src/app/providers/AppServicesProvider.js';

const h = React.createElement;

export default function App() {
  return h(
    AppServicesProvider,
    null,
    h(AppNavigator)
  );
}
