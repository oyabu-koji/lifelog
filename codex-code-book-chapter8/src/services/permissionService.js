const PERMISSION_MESSAGES = {
  camera: {
    granted: 'カメラを利用できます。',
    denied: 'カメラ権限がありません。写真ライブラリから選択してください。',
    unavailable: 'この端末ではカメラが利用できません。',
  },
  photo: {
    granted: '写真ライブラリを利用できます。',
    denied: '写真ライブラリ権限がありません。カメラ撮影を利用してください。',
    unavailable: 'この端末では写真ライブラリが利用できません。',
  },
  location: {
    granted: '位置情報を利用できます。',
    denied: '位置情報権限がないため、位置情報なしで保存します。',
    unavailable: '位置情報が利用できないため、位置情報なしで保存します。',
  },
  audio: {
    granted: '録音を利用できます。',
    denied: '録音権限がないため、音声なしで保存します。',
    unavailable: '録音が利用できないため、音声なしで保存します。',
  },
};

const FALLBACK_ACTIONS = {
  camera: 'use_photo_library',
  photo: 'use_camera',
  location: 'save_without_location',
  audio: 'save_without_audio',
};

const CONTINUE_POLICY = {
  camera: false,
  photo: true,
  location: true,
  audio: true,
};

export function evaluatePermission({ type, status }) {
  const normalizedStatus =
    status === 'granted' || status === 'denied' ? status : 'unavailable';
  const allowed = normalizedStatus === 'granted';

  return {
    type,
    status: normalizedStatus,
    allowed,
    canProceed: allowed || Boolean(CONTINUE_POLICY[type]),
    fallbackAction: allowed ? null : FALLBACK_ACTIONS[type] || null,
    message:
      PERMISSION_MESSAGES[type]?.[normalizedStatus] ||
      '権限状態を確認できませんでした。',
  };
}

export function summarizePermissionResults(results) {
  return results.map(evaluatePermission);
}
