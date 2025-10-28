// VLM Scene Analyzer for React Native
// Install dependencies: npm install react-native-image-picker @react-native-async-storage/async-storage

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Alert
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

// VLM Analyzer Class
class VLMSceneAnalyzer {
  constructor(apiKey, model = "gpt-4o") {
    this.apiKey = apiKey;
    this.model = model;
    this.apiUrl = "https://api.openai.com/v1/chat/completions";
  }

  // Convert React Native image to base64
  async encodeImage(imageUri) {
    try {
      // For React Native, we can use fetch to get the blob and convert to base64
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result.split(',')[1];
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      throw new Error(`Failed to encode image: ${error.message}`);
    }
  }

  async analyzeScene(imageBase64, customPrompt = null) {
    const prompt = customPrompt || `Analyze this image in detail. Provide:
1. A description of the overall scene
2. Key objects and people present
3. Actions or events occurring
4. Environmental context (location, time of day, weather if visible)
5. Any notable details or concerns you observe

Be specific and thorough in your analysis.`;

    const messages = [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`,
              detail: "auto"
            }
          }
        ]
      }
    ];

    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || response.statusText);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  async rewordForFirstResponders(analysis) {
    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `Take this information: ${analysis}. Pretend this information describes the user's current scenario and reword the information in a way that first responders not at the scene need to hear it. Be clear, concise, and prioritize critical details. Include as many details as possible and put everything into one paragraph.`
          }
        ]
      }
    ];

    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || response.statusText);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }
}

// React Native Component
export default function ImageAnalyzerApp() {
  const [apiKey, setApiKey] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [analysis, setAnalysis] = useState('');
  const [firstResponderMsg, setFirstResponderMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKeySaved, setApiKeySaved] = useState(false);

  // Load API key on mount
  React.useEffect(() => {
    loadApiKey();
  }, []);

  const loadApiKey = async () => {
    try {
      const savedKey = await AsyncStorage.getItem('openai_api_key');
      if (savedKey) {
        setApiKey(savedKey);
        setApiKeySaved(true);
      }
    } catch (error) {
      console.error('Error loading API key:', error);
    }
  };

  const saveApiKey = async () => {
    try {
      await AsyncStorage.setItem('openai_api_key', apiKey);
      setApiKeySaved(true);
      Alert.alert('Success', 'API key saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save API key');
    }
  };

  const clearApiKey = async () => {
    try {
      await AsyncStorage.removeItem('openai_api_key');
      setApiKey('');
      setApiKeySaved(false);
      Alert.alert('Success', 'API key cleared!');
    } catch (error) {
      Alert.alert('Error', 'Failed to clear API key');
    }
  };

  // Pick image from gallery
  const pickImageFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 1,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled image picker');
        } else if (response.errorCode) {
          Alert.alert('Error', response.errorMessage);
        } else if (response.assets && response.assets[0]) {
          setImageUri(response.assets[0].uri);
          setAnalysis('');
          setFirstResponderMsg('');
        }
      }
    );
  };

  // Take photo with camera
  const takePhoto = () => {
    launchCamera(
      {
        mediaType: 'photo',
        quality: 1,
      },
      (response) => {
        if (response.didCancel) {
          console.log('User cancelled camera');
        } else if (response.errorCode) {
          Alert.alert('Error', response.errorMessage);
        } else if (response.assets && response.assets[0]) {
          setImageUri(response.assets[0].uri);
          setAnalysis('');
          setFirstResponderMsg('');
        }
      }
    );
  };

  // Analyze the image
  const analyzeImage = async () => {
    if (!apiKey) {
      Alert.alert('Error', 'Please enter your OpenAI API key first');
      return;
    }

    if (!imageUri) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }

    setLoading(true);
    try {
      const analyzer = new VLMSceneAnalyzer(apiKey);
      
      // Encode image
      const base64Image = await analyzer.encodeImage(imageUri);
      
      // Get initial analysis
      const result = await analyzer.analyzeScene(base64Image);
      setAnalysis(result);
      
      // Reword for first responders
      const responderMsg = await analyzer.rewordForFirstResponders(result);
      setFirstResponderMsg(responderMsg);
      
    } catch (error) {
      Alert.alert('Error', error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Scene Analyzer</Text>

        {/* API Key Section */}
        {!apiKeySaved ? (
          <View style={styles.apiKeySection}>
            <Text style={styles.label}>OpenAI API Key:</Text>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="sk-..."
              secureTextEntry
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.button} onPress={saveApiKey}>
              <Text style={styles.buttonText}>Save API Key</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.apiKeySection}>
            <Text style={styles.successText}>✓ API Key Saved</Text>
            <TouchableOpacity style={styles.secondaryButton} onPress={clearApiKey}>
              <Text style={styles.buttonText}>Clear API Key</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Image Selection */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={pickImageFromGallery}>
            <Text style={styles.buttonText}>📷 Choose from Gallery</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.button} onPress={takePhoto}>
            <Text style={styles.buttonText}>📸 Take Photo</Text>
          </TouchableOpacity>
        </View>

        {/* Image Preview */}
        {imageUri && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.image} />
          </View>
        )}

        {/* Analyze Button */}
        {imageUri && (
          <TouchableOpacity 
            style={[styles.analyzeButton, loading && styles.buttonDisabled]} 
            onPress={analyzeImage}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>🔍 Analyze Scene</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Results */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Analyzing image...</Text>
          </View>
        )}

        {analysis && !loading && (
          <View style={styles.resultsContainer}>
            <Text style={styles.sectionTitle}>Original Analysis:</Text>
            <Text style={styles.analysisText}>{analysis}</Text>
          </View>
        )}

        {firstResponderMsg && !loading && (
          <View style={styles.resultsContainer}>
            <Text style={styles.sectionTitle}>First Responder Format:</Text>
            <Text style={styles.responderText}>{firstResponderMsg}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  apiKeySection: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 10,
  },
  buttonContainer: {
    gap: 10,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#FF3B30',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  analyzeButton: {
    backgroundColor: '#34C759',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  successText: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  imageContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 8,
    resizeMode: 'contain',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  resultsContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  analysisText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#555',
  },
  responderText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#007AFF',
    fontWeight: '500',
  },
});