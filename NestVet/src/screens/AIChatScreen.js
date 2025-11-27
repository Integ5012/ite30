import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

export default function AIChatScreen() {
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);
  
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm your AI pet care assistant. How can I help you with your pets today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState('');

  // Load user name
  useEffect(() => {
    const loadUserName = async () => {
      try {
        const userDataString = await AsyncStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          setUserName(userData.firstName);
        }
      } catch (e) {
        console.error('Failed to load user data', e);
      }
    };
    loadUserName();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      // Get OpenRouter API key from app.json
      const apiKey = Constants.expoConfig?.extra?.openRouterApiKey;
      
      if (!apiKey) {
        throw new Error('OpenRouter API key not configured in app.json');
      }

      // Call OpenRouter API
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://nestvet.app', // Optional: Your app's URL
          'X-Title': 'NestVet' // Optional: Your app's name
        },
        body: JSON.stringify({
          model: 'tngtech/deepseek-r1t2-chimera:free', // Free model - you can change this
          messages: [
            {
              role: 'system',
              content: `You are a helpful pet care assistant for a veterinary appointment app called NestVet. 
              The user's name is ${userName}. Provide friendly, informative advice about pet health, 
              veterinary care, and general pet wellness. Keep responses concise and helpful.`
            },
            // Include last 5 messages for context
            ...messages.slice(-5).map(msg => ({
              role: msg.sender === 'user' ? 'user' : 'assistant',
              content: msg.text
            })),
            {
              role: 'user',
              content: userMessage.text
            }
          ],
          temperature: 0.7,
          max_tokens: 500
        })
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('OpenRouter error:', errorData);
        throw new Error(errorData.error?.message || 'API request failed');
      }

      const data = await response.json();
      console.log('Response data:', JSON.stringify(data, null, 2));

      if (data.choices && data.choices[0]?.message?.content) {
        const aiMessage = {
          id: Date.now() + 1,
          text: data.choices[0].message.content,
          sender: 'ai',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        throw new Error('Invalid response format from OpenRouter');
      }
    } catch (error) {
      console.error('OpenRouter API error:', error);
      console.error('Error message:', error.message);
      
      Alert.alert(
        'Error',
        `Unable to get response: ${error.message}`
      );
      
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={27} color="black" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>AI Pet Assistant</Text>
          <Text style={styles.headerSubtitle}>Powered by OpenRouter</Text>
        </View>
      </View>

      {/* Messages Container */}
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.sender === 'user'
                  ? styles.userBubble
                  : styles.aiBubble
              ]}
            >
              <Text
                style={[
                  styles.messageText,
                  message.sender === 'user'
                    ? styles.userText
                    : styles.aiText
                ]}
              >
                {message.text}
              </Text>
              <Text
                style={[
                  styles.timestamp,
                  message.sender === 'user'
                    ? styles.userTimestamp
                    : styles.aiTimestamp
                ]}
              >
                {formatTime(message.timestamp)}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={[styles.messageBubble, styles.aiBubble]}>
              <ActivityIndicator color="#666" />
            </View>
          )}
        </ScrollView>
        <KeyboardAvoidingView 
          style={styles.keyboardAvoid}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
          {/* Input Area */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ask about pet care..."
              placeholderTextColor="#999"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={sendMessage}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[
                styles.sendButton,
                (!inputText.trim() || loading) && styles.sendButtonDisabled
              ]}
              onPress={sendMessage}
              disabled={!inputText.trim() || loading}
            >
              <Ionicons
                name="send"
                size={20}
                color={!inputText.trim() || loading ? '#ccc' : '#FFF'}
              />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F2'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  backButton: {
    marginRight: 15
  },
  headerContent: {
    flex: 1
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'LeagueSpartan-SemiBold',
    color: '#000'
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'LeagueSpartan-Regular',
    color: '#666'
  },
  keyboardAvoid: {
    flex: 1
  },
  messagesContainer: {
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 120
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 15,
    borderRadius: 20,
    marginBottom: 15
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#DDB476',
    borderBottomRightRadius: 5
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  messageText: {
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    lineHeight: 22
  },
  userText: {
    color: '#FFF'
  },
  aiText: {
    color: '#000'
  },
  timestamp: {
    fontSize: 11,
    fontFamily: 'LeagueSpartan-Regular',
    marginTop: 5
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'right'
  },
  aiTimestamp: {
    color: '#999',
    textAlign: 'left'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFF',
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  input: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    paddingTop: 10,
    fontSize: 16,
    fontFamily: 'LeagueSpartan-Regular',
    maxHeight: 100,
    marginRight: 10
  },
  sendButton: {
    backgroundColor: '#DDB476',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2
  },
  sendButtonDisabled: {
    backgroundColor: '#E0E0E0'
  }
});