import { Alert, Platform } from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType, PhotoQuality } from 'react-native-image-picker';
import { request, PERMISSIONS, RESULTS, Permission } from 'react-native-permissions';

export interface CameraOptions {
  mediaType?: MediaType;
  quality?: PhotoQuality;
  includeBase64?: boolean;
  maxWidth?: number;
  maxHeight?: number;
}

export interface CameraResult {
  uri: string;
  fileName?: string;
  type?: string;
  fileSize?: number;
  base64?: string;
}

class CameraService {
  private async requestCameraPermission(): Promise<boolean> {
    try {
      const permission: Permission = Platform.OS === 'ios' 
        ? PERMISSIONS.IOS.CAMERA 
        : PERMISSIONS.ANDROID.CAMERA;
      
      const result = await request(permission);
      return result === RESULTS.GRANTED;
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  }

  private async requestStoragePermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        const permission = PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
        const result = await request(permission);
        return result === RESULTS.GRANTED;
      }
      return true; // iOS doesn't need explicit storage permission for image picker
    } catch (error) {
      console.error('Error requesting storage permission:', error);
      return false;
    }
  }

  public async openCamera(options: CameraOptions = {}): Promise<CameraResult | null> {
    try {
      const hasPermission = await this.requestCameraPermission();
      
      if (!hasPermission) {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to take photos of parts.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => console.log('Open app settings') }
          ]
        );
        return null;
      }

      return new Promise((resolve) => {
        const defaultOptions = {
          mediaType: 'photo' as MediaType,
          quality: 0.8 as PhotoQuality,
          includeBase64: false,
          maxWidth: 1024,
          maxHeight: 1024,
          ...options,
        };

        launchCamera(defaultOptions, (response: ImagePickerResponse) => {
          if (response.didCancel || response.errorMessage) {
            resolve(null);
            return;
          }

          const asset = response.assets?.[0];
          if (asset && asset.uri) {
            resolve({
              uri: asset.uri,
              fileName: asset.fileName,
              type: asset.type,
              fileSize: asset.fileSize,
              base64: asset.base64,
            });
          } else {
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.error('Error opening camera:', error);
      Alert.alert('Error', 'Failed to open camera. Please try again.');
      return null;
    }
  }

  public async openGallery(options: CameraOptions = {}): Promise<CameraResult | null> {
    try {
      const hasPermission = await this.requestStoragePermission();
      
      if (!hasPermission) {
        Alert.alert(
          'Storage Permission Required',
          'Please grant storage permission to select photos.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => console.log('Open app settings') }
          ]
        );
        return null;
      }

      return new Promise((resolve) => {
        const defaultOptions = {
          mediaType: 'photo' as MediaType,
          quality: 0.8 as PhotoQuality,
          includeBase64: false,
          selectionLimit: 1,
          ...options,
        };

        launchImageLibrary(defaultOptions, (response: ImagePickerResponse) => {
          if (response.didCancel || response.errorMessage) {
            resolve(null);
            return;
          }

          const asset = response.assets?.[0];
          if (asset && asset.uri) {
            resolve({
              uri: asset.uri,
              fileName: asset.fileName,
              type: asset.type,
              fileSize: asset.fileSize,
              base64: asset.base64,
            });
          } else {
            resolve(null);
          }
        });
      });
    } catch (error) {
      console.error('Error opening gallery:', error);
      Alert.alert('Error', 'Failed to open gallery. Please try again.');
      return null;
    }
  }

  public showImagePickerOptions(
    onCameraPress: () => void,
    onGalleryPress: () => void,
    title: string = 'Select Image'
  ): void {
    Alert.alert(
      title,
      'Choose how you want to select an image',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Camera', onPress: onCameraPress },
        { text: 'Gallery', onPress: onGalleryPress },
      ]
    );
  }

  // Barcode/QR Code scanning simulation
  public async scanBarcode(): Promise<string | null> {
    try {
      const hasPermission = await this.requestCameraPermission();
      
      if (!hasPermission) {
        Alert.alert(
          'Camera Permission Required',
          'Please grant camera permission to scan barcodes.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Settings', onPress: () => console.log('Open app settings') }
          ]
        );
        return null;
      }

      // In a real implementation, you would use a barcode scanning library
      // like react-native-vision-camera with ML Kit or react-native-qrcode-scanner
      
      return new Promise((resolve) => {
        Alert.alert(
          'Barcode Scanner',
          'In a production app, this would open the camera for barcode scanning.\n\nFor demo purposes, enter a part number:',
          [
            { text: 'Cancel', onPress: () => resolve(null) },
            {
              text: 'Demo Scan',
              onPress: () => {
                // Simulate a scanned barcode
                const demoPartNumbers = [
                  'BP-123456',
                  'ENG-789012',
                  'BR-345678',
                  'SUS-901234',
                ];
                const randomPart = demoPartNumbers[Math.floor(Math.random() * demoPartNumbers.length)];
                resolve(randomPart);
              }
            }
          ]
        );
      });
    } catch (error) {
      console.error('Error scanning barcode:', error);
      Alert.alert('Error', 'Failed to scan barcode. Please try again.');
      return null;
    }
  }

  // Image-based part search
  public async searchByImage(imageUri: string): Promise<any[]> {
    try {
      // In a real implementation, this would:
      // 1. Upload the image to your ML service
      // 2. Use computer vision to identify the part
      // 3. Return search results based on visual similarity
      
      console.log('Searching for parts using image:', imageUri);
      
      // Simulate image search results
      return new Promise((resolve) => {
        setTimeout(() => {
          const mockResults = [
            {
              id: 'img-search-1',
              name: 'Brake Pad Set - Front',
              partNumber: 'BP-IMG-001',
              price: 2500,
              confidence: 0.85,
              images: [imageUri],
            },
            {
              id: 'img-search-2',
              name: 'Brake Disc Rotor',
              partNumber: 'BD-IMG-002',
              price: 4200,
              confidence: 0.72,
              images: [imageUri],
            },
          ];
          resolve(mockResults);
        }, 2000);
      });
    } catch (error) {
      console.error('Error searching by image:', error);
      throw new Error('Failed to search by image');
    }
  }
}

export const cameraService = new CameraService();