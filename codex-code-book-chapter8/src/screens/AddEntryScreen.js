import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ROUTES } from '../app/navigation/routes.js';
import { useAppServices } from '../app/providers/AppServicesProvider.js';
import { commonStyles } from '../components/common/commonStyles.js';
import { ValidationError } from '../event/validateEventInput.js';
import { summarizePermissionResults } from '../services/permissionService.js';

const h = React.createElement;

function upsertPermissionStatus(current, nextStatus) {
  const others = current.filter((status) => status.type !== nextStatus.type);
  return [...others, nextStatus];
}

export function AddEntryScreen({ navigation }) {
  const { eventService, locationService, mediaService } = useAppServices();
  const [photoUri, setPhotoUri] = useState('');
  const [audioUri, setAudioUri] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [permissionStatuses, setPermissionStatuses] = useState([]);
  const [permissionNotices, setPermissionNotices] = useState([]);

  useEffect(() => {
    setPermissionNotices(summarizePermissionResults(permissionStatuses));
  }, [permissionStatuses]);

  const canSave = useMemo(
    () => photoUri.trim() !== '' && !isSaving && !isRecording,
    [photoUri, isSaving, isRecording]
  );

  function recordPermissionStatus(nextStatus) {
    setPermissionStatuses((prev) => upsertPermissionStatus(prev, nextStatus));
  }

  async function handlePickFromLibrary() {
    const result = await mediaService.pickFromLibrary();
    if (result.status === 'granted') {
      setPhotoUri(result.uri);
      setFeedback('');
      recordPermissionStatus({ type: 'photo', status: 'granted' });
      return;
    }

    if (result.status === 'denied') {
      setFeedback('写真ライブラリ権限が必要です。');
      recordPermissionStatus({ type: 'photo', status: 'denied' });
    }
  }

  async function handleTakePhoto() {
    const result = await mediaService.pickFromCamera();
    if (result.status === 'granted') {
      setPhotoUri(result.uri);
      setFeedback('');
      recordPermissionStatus({ type: 'camera', status: 'granted' });
      return;
    }

    if (result.status === 'denied') {
      setFeedback('カメラ権限が必要です。');
      recordPermissionStatus({ type: 'camera', status: 'denied' });
    }
  }

  async function handleToggleRecording() {
    if (!isRecording) {
      setAudioUri('');
      const result = await mediaService.startRecording();
      if (result.status === 'granted') {
        setIsRecording(true);
        setFeedback('録音中です。終了するときは「録音を終了」を押してください。');
        recordPermissionStatus({ type: 'audio', status: 'granted' });
        return;
      }

      if (result.status === 'denied') {
        setFeedback('録音権限がありません。音声なしで保存できます。');
        recordPermissionStatus({ type: 'audio', status: 'denied' });
      }
      return;
    }

    const result = await mediaService.stopRecording();
    setIsRecording(false);
    if (result.status === 'granted' && result.uri) {
      setAudioUri(result.uri);
      setFeedback('音声を添付しました。');
      return;
    }

    setAudioUri('');
    setFeedback('録音データを取得できませんでした。');
  }

  async function handleSave() {
    if (photoUri.trim() === '') {
      setFeedback('写真を選択してください。');
      return;
    }

    setIsSaving(true);
    setFeedback('');

    let locationInput = {};
    try {
      locationInput = await locationService.getCurrentLocation();
      recordPermissionStatus({ type: 'location', status: 'granted' });
    } catch {
      recordPermissionStatus({ type: 'location', status: 'denied' });
    }

    try {
      await eventService.createEvent({
        photoUri,
        audioUri,
        ...locationInput,
      });
      navigation.navigate(ROUTES.HOME);
    } catch (error) {
      if (error instanceof ValidationError && error.code === 'PHOTO_REQUIRED') {
        setFeedback('写真を選択してください。');
      } else {
        setFeedback('保存に失敗しました。時間をおいて再試行してください。');
      }
    } finally {
      setIsSaving(false);
    }
  }

  return h(
    ScrollView,
    { contentContainerStyle: commonStyles.screen },
    h(Text, { style: commonStyles.heading }, '記録を追加'),
    h(Text, { style: commonStyles.subText }, '写真は必須、音声は任意です。'),
    h(
      View,
      { style: styles.buttonRow },
      h(
        Pressable,
        {
          style: [commonStyles.secondaryButton, styles.actionButton],
          onPress: handleTakePhoto,
        },
        h(Text, { style: commonStyles.secondaryButtonText }, '撮影する')
      ),
      h(
        Pressable,
        {
          style: [commonStyles.secondaryButton, styles.actionButton],
          onPress: handlePickFromLibrary,
        },
        h(Text, { style: commonStyles.secondaryButtonText }, 'ライブラリから選ぶ')
      )
    ),
    photoUri
      ? h(Image, { source: { uri: photoUri }, style: styles.previewImage })
      : h(Text, { style: commonStyles.subText }, '写真が未選択です。'),
    h(
      View,
      { style: [styles.buttonRow, commonStyles.section] },
      h(
        Pressable,
        {
          style: [commonStyles.secondaryButton, styles.actionButton],
          onPress: handleToggleRecording,
        },
        h(
          Text,
          { style: commonStyles.secondaryButtonText },
          isRecording ? '録音を終了' : audioUri ? '録音をやり直す' : '音声を録音'
        )
      )
    ),
    audioUri ? h(Text, { style: commonStyles.subText }, '音声を添付済みです。') : null,
    feedback ? h(Text, { style: styles.feedbackText }, feedback) : null,
    permissionNotices.length > 0
      ? h(
          View,
          { style: [commonStyles.card, commonStyles.section] },
          permissionNotices.map((notice) =>
            h(Text, { key: notice.type, style: commonStyles.subText }, `・${notice.message}`)
          )
        )
      : null,
    h(
      Pressable,
      {
        style: [
          commonStyles.primaryButton,
          commonStyles.section,
          !canSave ? styles.disabledButton : null,
        ],
        onPress: handleSave,
        disabled: !canSave,
      },
      isSaving
        ? h(ActivityIndicator, { size: 'small', color: '#ffffff' })
        : h(Text, { style: commonStyles.primaryButtonText }, '保存する')
    ),
    h(
      Pressable,
      {
        style: [commonStyles.secondaryButton, commonStyles.section],
        onPress: () => navigation.navigate(ROUTES.HOME),
      },
      h(Text, { style: commonStyles.secondaryButtonText }, 'ホームへ戻る')
    )
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
  },
  previewImage: {
    width: '100%',
    height: 240,
    borderRadius: 12,
    marginTop: 12,
    backgroundColor: '#e2e8f0',
  },
  feedbackText: {
    marginTop: 12,
    color: '#1f2937',
    fontSize: 13,
  },
  disabledButton: {
    opacity: 0.4,
  },
});
