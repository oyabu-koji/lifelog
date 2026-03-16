export class MediaService {
  constructor({
    imagePicker,
    audioApi,
  } = {}) {
    this.imagePicker = imagePicker;
    this.audioApi = audioApi;
    this.currentRecording = null;
  }

  async pickFromLibrary() {
    const permission =
      await this.imagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return { status: 'denied', permissionType: 'photo' };
    }

    const result = await this.imagePicker.launchImageLibraryAsync({
      mediaTypes: this.imagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (result.canceled) {
      return { status: 'cancelled' };
    }

    return {
      status: 'granted',
      permissionType: 'photo',
      uri: result.assets[0].uri,
    };
  }

  async pickFromCamera() {
    const permission = await this.imagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      return { status: 'denied', permissionType: 'camera' };
    }

    const result = await this.imagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (result.canceled) {
      return { status: 'cancelled' };
    }

    return {
      status: 'granted',
      permissionType: 'camera',
      uri: result.assets[0].uri,
    };
  }

  async startRecording() {
    const permission = await this.audioApi.requestPermissionsAsync();
    if (!permission.granted) {
      return { status: 'denied', permissionType: 'audio' };
    }

    await this.audioApi.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const recording = new this.audioApi.Recording();
    await recording.prepareToRecordAsync(
      this.audioApi.RecordingOptionsPresets.HIGH_QUALITY
    );
    await recording.startAsync();
    this.currentRecording = recording;

    return { status: 'granted', permissionType: 'audio' };
  }

  async stopRecording() {
    if (!this.currentRecording) {
      return { status: 'idle' };
    }

    await this.currentRecording.stopAndUnloadAsync();
    const uri = this.currentRecording.getURI();
    this.currentRecording = null;

    return {
      status: 'granted',
      permissionType: 'audio',
      uri: uri || undefined,
    };
  }
}
