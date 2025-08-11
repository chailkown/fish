import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { launchImageLibrary, launchCamera, ImagePickerResponse, Asset } from 'react-native-image-picker';
import axios from 'axios';

interface FishAnalysisResult {
  fish_name: string;
  confidence: number;
  all_predictions: Array<{
    label: string;
    score: number;
  }>;
}

function App(): React.JSX.Element {
  const [selectedImage, setSelectedImage] = useState<Asset | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<FishAnalysisResult | null>(null);

  const selectImage = () => {
    Alert.alert(
      '이미지 선택',
      '이미지를 선택하는 방법을 선택하세요',
      [
        {
          text: '갤러리에서 선택',
          onPress: () => pickImageFromGallery(),
        },
        {
          text: '카메라로 촬영',
          onPress: () => takePhoto(),
        },
        {
          text: '취소',
          style: 'cancel',
        },
      ]
    );
  };

  const pickImageFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) {
          return;
        }
        if (response.errorCode) {
          Alert.alert('오류', '이미지 선택 중 오류가 발생했습니다.');
          return;
        }
        if (response.assets && response.assets[0]) {
          setSelectedImage(response.assets[0]);
          setAnalysisResult(null);
        }
      }
    );
  };

  const takePhoto = () => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      },
      (response: ImagePickerResponse) => {
        if (response.didCancel) {
          return;
        }
        if (response.errorCode) {
          Alert.alert('오류', '카메라 사용 중 오류가 발생했습니다.');
          return;
        }
        if (response.assets && response.assets[0]) {
          setSelectedImage(response.assets[0]);
          setAnalysisResult(null);
        }
      }
    );
  };

  const analyzeFish = async () => {
    if (!selectedImage) {
      Alert.alert('알림', '먼저 이미지를 선택해주세요.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: selectedImage.uri,
        type: selectedImage.type || 'image/jpeg',
        name: selectedImage.fileName || 'fish.jpg',
      } as any);

      const response = await axios.post('http://10.0.2.2:8000/analyze-fish', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });

      setAnalysisResult(response.data);
    } catch (error: any) {
      console.error('분석 오류:', error);
      Alert.alert(
        '분석 실패',
        error.response?.data?.detail || '이미지 분석 중 오류가 발생했습니다.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetApp = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>🐟 물고기 분류 AI</Text>
          <Text style={styles.subtitle}>
            물고기 사진을 업로드하면 AI가 자동으로 분석해서 알려드립니다!
          </Text>
        </View>

        <View style={styles.content}>
          {!selectedImage ? (
            <TouchableOpacity style={styles.uploadButton} onPress={selectImage}>
              <Text style={styles.uploadButtonText}>📷 이미지 선택하기</Text>
              <Text style={styles.uploadHint}>카메라로 촬영하거나 갤러리에서 선택하세요</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.imageSection}>
              <Image source={{ uri: selectedImage.uri }} style={styles.selectedImage} />
              <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.analyzeButton} onPress={analyzeFish}>
                  <Text style={styles.analyzeButtonText}>🔍 분석하기</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.resetButton} onPress={resetApp}>
                  <Text style={styles.resetButtonText}>🔄 다시 선택</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {isAnalyzing && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>AI가 이미지를 분석하고 있습니다...</Text>
              <Text style={styles.loadingSubtext}>물고기 종류를 판별하는 중입니다</Text>
            </View>
          )}

          {analysisResult && (
            <View style={styles.resultContainer}>
              <Text style={styles.resultTitle}>🎯 분석 결과</Text>
              <View style={styles.fishInfo}>
                <Text style={styles.fishIcon}>🐟</Text>
                <Text style={styles.fishName}>{analysisResult.fish_name}</Text>
                <View style={styles.confidenceBar}>
                  <View 
                    style={[
                      styles.confidenceFill, 
                      { width: `${analysisResult.confidence * 100}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.confidenceText}>
                  신뢰도: {(analysisResult.confidence * 100).toFixed(1)}%
                </Text>
              </View>
              
              <View style={styles.additionalInfo}>
                <Text style={styles.infoText}>
                  이 결과는 AI가 이미지를 분석하여 도출한 것입니다.
                </Text>
                <TouchableOpacity style={styles.analyzeAgainButton} onPress={resetApp}>
                  <Text style={styles.analyzeAgainButtonText}>다른 이미지 분석하기</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 22,
  },
  content: {
    flex: 1,
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  uploadButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  uploadHint: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    textAlign: 'center',
  },
  imageSection: {
    marginBottom: 20,
  },
  selectedImage: {
    width: '100%',
    height: 300,
    borderRadius: 15,
    marginBottom: 15,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  analyzeButton: {
    backgroundColor: '#27ae60',
    padding: 15,
    borderRadius: 10,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  analyzeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resetButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 10,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 30,
  },
  loadingText: {
    fontSize: 16,
    color: '#2c3e50',
    marginTop: 15,
    fontWeight: 'bold',
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 5,
  },
  resultContainer: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 20,
  },
  fishInfo: {
    alignItems: 'center',
    marginBottom: 20,
  },
  fishIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  fishName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  confidenceBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#ecf0f1',
    borderRadius: 4,
    marginBottom: 10,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#3498db',
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 16,
    color: '#7f8c8d',
    fontWeight: 'bold',
  },
  additionalInfo: {
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 15,
    lineHeight: 20,
  },
  analyzeAgainButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    paddingHorizontal: 30,
  },
  analyzeAgainButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default App;
