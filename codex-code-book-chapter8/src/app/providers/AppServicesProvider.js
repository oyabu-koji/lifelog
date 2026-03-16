import React, { createContext, useContext, useMemo } from 'react';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { EventService } from '../../services/eventService.js';
import { LocationService } from '../../services/locationService.js';
import { MediaService } from '../../services/mediaService.js';
import { ExpoEventRepository } from '../../storage/expoEventRepository.js';
import { generateUuid } from '../../utils/generateUuid.js';

const AppServicesContext = createContext(null);

export function AppServicesProvider({ children }) {
  const services = useMemo(() => {
    const repository = new ExpoEventRepository();
    const eventService = new EventService({
      repository,
      idGenerator: generateUuid,
    });

    return {
      eventService,
      locationService: new LocationService({ locationApi: Location }),
      mediaService: new MediaService({
        imagePicker: ImagePicker,
        audioApi: Audio,
      }),
    };
  }, []);

  return React.createElement(
    AppServicesContext.Provider,
    { value: services },
    children
  );
}

export function useAppServices() {
  const context = useContext(AppServicesContext);
  if (!context) {
    throw new Error('useAppServices must be used within AppServicesProvider');
  }
  return context;
}
