import { describe, expect, it } from 'vitest';
import { MediaService } from './mediaService.js';

class FakeRecording {
  async prepareToRecordAsync() {}

  async startAsync() {}

  async stopAndUnloadAsync() {}

  getURI() {
    return 'file:///audio.m4a';
  }
}

describe('MediaService', () => {
  it('ライブラリ権限拒否時は denied を返す', async () => {
    const service = new MediaService({
      imagePicker: {
        async requestMediaLibraryPermissionsAsync() {
          return { granted: false };
        },
      },
    });

    await expect(service.pickFromLibrary()).resolves.toEqual({
      status: 'denied',
      permissionType: 'photo',
    });
  });

  it('録音開始と停止で audio URI を返す', async () => {
    const service = new MediaService({
      audioApi: {
        Recording: FakeRecording,
        RecordingOptionsPresets: { HIGH_QUALITY: 'high' },
        async requestPermissionsAsync() {
          return { granted: true };
        },
        async setAudioModeAsync() {},
      },
    });

    await expect(service.startRecording()).resolves.toEqual({
      status: 'granted',
      permissionType: 'audio',
    });

    await expect(service.stopRecording()).resolves.toEqual({
      status: 'granted',
      permissionType: 'audio',
      uri: 'file:///audio.m4a',
    });
  });
});
