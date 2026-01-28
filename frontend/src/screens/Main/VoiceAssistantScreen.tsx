import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView, Animated, Alert } from 'react-native';
import { Audio } from 'expo-av';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { Typography } from '../../components/Typography';
import { Card } from '../../components/Card';
import { theme } from '../../constants/theme';
import { setVoiceUsedToday } from '../../utils/storage';
import { sendVoiceCommand, translateText } from '../../services/api';

interface Message {
    id: string;
    type: 'user' | 'assistant';
    text: string;
    translation?: string;
    timestamp: Date;
}

export const VoiceAssistantScreen = ({ navigation }: any) => {
    // IMPORTANT: Voice assistant is USER-INITIATED ONLY
    // - NO auto-start on screen load
    // - NO background listening
    // - Mic button is the ONLY trigger
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            type: 'assistant',
            text: "MindEase இன் குரல் உதவியாளருக்கு வரவேற்கிறோம்.",
            timestamp: new Date()
        }
    ]);
    const [pulseAnim] = useState(new Animated.Value(1));

    // Play greeting audio when user enters Voice Assistant screen
    useEffect(() => {
        const playGreeting = async () => {
            try {
                // Configure audio mode for playback
                await Audio.setAudioModeAsync({
                    allowsRecordingIOS: false,
                    playsInSilentModeIOS: true,
                    staysActiveInBackground: false,
                });

                // Load and play the greeting audio
                const { sound } = await Audio.Sound.createAsync(
                    require('../../../assets/audio/welcome_voice.mp3'),
                    { shouldPlay: true }
                );

                // Unload sound after playback completes
                sound.setOnPlaybackStatusUpdate((status) => {
                    if (status.isLoaded && status.didJustFinish) {
                        sound.unloadAsync();
                    }
                });
            } catch (error) {
                console.warn('Failed to play greeting audio:', error);
                // Continue even if greeting fails
            }
        };

        playGreeting();
    }, []); // Play once when screen loads

    const startRecording = async () => {
        try {
            const permission = await Audio.requestPermissionsAsync();
            if (permission.status !== 'granted') {
                Alert.alert('Permission Denied', 'Microphone access is needed to use voice assistant.');
                return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );
            setRecording(recording);
            setIsRecording(true);

            // Track voice assistant usage
            await setVoiceUsedToday();

            // Start pulse animation
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.2,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } catch (err) {
            console.error('Failed to start recording', err);
            Alert.alert('Error', 'Failed to start recording. Please try again.');
        }
    };

    const stopRecording = async () => {
        if (!recording) return;

        try {
            // 1. INSTANT FEEDBACK: Show "Processing..." immediately
            setIsRecording(false);
            pulseAnim.stopAnimation();
            pulseAnim.setValue(1);

            const tempUserMsgId = Date.now().toString();
            setMessages(prev => [...prev, {
                id: tempUserMsgId,
                type: 'user',
                text: 'Processing...', // Instant Placeholder
                timestamp: new Date()
            }]);

            // 2. Stop Recording (Async)
            await recording.stopAndUnloadAsync();
            const uri = recording.getURI();
            console.log('[Voice Assistant] Recording URI:', uri);
            setRecording(null);

            if (!uri) {
                // If failed, remove the temp message
                setMessages(prev => prev.filter(msg => msg.id !== tempUserMsgId));
                return;
            }

            // 3. Call Backend API
            let response;
            try {
                response = await sendVoiceCommand(uri);
                console.log('[Voice Assistant] Response received:', {
                    hasUserText: !!response.user_text,
                    userText: response.user_text,
                    hasResponseText: !!response.response_text,
                });
            } catch (error: any) {
                console.error('Voice command failed:', error);
                // Remove the temporary "Processing..." message
                setMessages(prev => prev.filter(msg => msg.id !== tempUserMsgId));
                // Show error to user
                Alert.alert(
                    "Connection Error",
                    error.message || "Failed to connect to the voice assistant. Please check:\n\n1. Backend server is running\n2. Both devices are on the same Wi-Fi network\n3. Firewall is not blocking the connection",
                    [{ text: "OK" }]
                );
                return;
            }

            // 3. Update User Message with actual transcribed text
            // The backend should return user_text with the transcribed speech
            // Handle user_text (success) field
            const userText = (response.user_text || "").trim();
            console.log('[Voice Assistant] Updating user message with text:', userText || '(empty)');

            if (userText) {
                // Only update if we have actual text
                setMessages(prev => prev.map(msg => {
                    if (msg.id === tempUserMsgId) {
                        return { ...msg, text: userText };
                    }
                    return msg;
                }));
            } else {
                // If no text, show a placeholder or remove the message
                setMessages(prev => prev.map(msg => {
                    if (msg.id === tempUserMsgId) {
                        return { ...msg, text: "Could not transcribe audio" };
                    }
                    return msg;
                }));
            }

            if (response.error) {
                Alert.alert("Assistant Error", response.error);
                return;
            }

            // 4. Add Assistant Response
            if (response.response_text) {
                setMessages(prev => [...prev, {
                    id: Date.now().toString(),
                    type: 'assistant',
                    text: response.response_text,
                    timestamp: new Date()
                }]);
            }

            // 5. Play Audio Response
            if (response.audio_url) {
                try {
                    const { sound } = await Audio.Sound.createAsync(
                        { uri: response.audio_url },
                        { shouldPlay: true }
                    );
                    sound.setOnPlaybackStatusUpdate((status) => {
                        if (status.isLoaded && status.didJustFinish) {
                            sound.unloadAsync();
                        }
                    });
                } catch (audioErr) {
                    console.log("Error playing response audio:", audioErr);
                }
            }
        } catch (err) {
            console.error('Failed to process recording', err);
            Alert.alert('Error', 'Failed to connect to assistant.');
            // Remove the temp message if it exists/failed
        }
    };

    const handleMicPress = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const handleTranslate = async (messageId: string, text: string) => {
        try {
            const result = await translateText(text);
            setMessages(prev => prev.map(msg => {
                if (msg.id === messageId) {
                    return { ...msg, translation: result.translated_text };
                }
                return msg;
            }));
        } catch (error) {
            Alert.alert("Translation Failed", "Could not translate the message.");
        }
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Typography style={{ fontSize: 24 }}>←</Typography>
                    </TouchableOpacity>
                    <Typography variant="header">Talk to Assistant</Typography>
                </View>

                {/* Chat Messages */}
                <ScrollView
                    style={styles.chatContainer}
                    contentContainerStyle={styles.chatContent}
                >
                    {messages.map(msg => (
                        <View
                            key={msg.id}
                            style={[
                                styles.messageContainer,
                                msg.type === 'user' ? styles.userMessage : styles.assistantMessage
                            ]}
                        >
                            <Card style={[
                                styles.messageBubble,
                                msg.type === 'user' && styles.userMessageBubble
                            ]}>
                                <Typography
                                    variant="body"
                                    color={msg.type === 'user' ? 'white' : theme.colors.text}
                                >
                                    {msg.text || 'Empty message'}
                                </Typography>

                                {msg.type === 'assistant' && msg.text && (
                                    <View style={{ marginTop: 8 }}>
                                        {msg.translation ? (
                                            <View style={{ borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 8, marginTop: 4 }}>
                                                <Typography variant="caption" color={theme.colors.textSecondary} style={{ marginBottom: 2 }}>
                                                    Translation:
                                                </Typography>
                                                <Typography variant="body" color={theme.colors.text}>
                                                    {msg.translation}
                                                </Typography>
                                            </View>
                                        ) : (
                                            <TouchableOpacity
                                                onPress={() => handleTranslate(msg.id, msg.text)}
                                                style={{ alignSelf: 'flex-start', paddingVertical: 4 }}
                                            >
                                                <Typography variant="caption" color={theme.colors.primary}>
                                                    Translate to English
                                                </Typography>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                )}
                            </Card>
                        </View>
                    ))}
                </ScrollView>

                {/* Voice Input Area */}
                <View style={styles.inputArea}>
                    {isRecording && (
                        <View style={styles.recordingIndicator}>
                            <View style={styles.recordingDot} />
                            <Typography variant="body" color={theme.colors.error}>
                                Recording...
                            </Typography>
                        </View>
                    )}

                    {!isRecording && (
                        <Typography variant="body" color={theme.colors.textSecondary} align="center">
                            Tap the microphone to speak
                        </Typography>
                    )}

                    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                        <TouchableOpacity
                            style={[
                                styles.micButton,
                                isRecording && styles.micButtonActive
                            ]}
                            onPress={handleMicPress}
                            activeOpacity={0.8}
                        >
                            <Typography style={styles.micIcon}>
                                🎤
                            </Typography>
                        </TouchableOpacity>
                    </Animated.View>

                    <Typography variant="caption" color={theme.colors.textSecondary} align="center">
                        {isRecording ? 'Tap again to stop' : 'Your conversations are private and secure'}
                    </Typography>
                </View>
            </View >
        </ScreenWrapper >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: theme.spacing.lg,
        gap: theme.spacing.md,
    },
    backBtn: {
        padding: theme.spacing.sm,
    },
    chatContainer: {
        flex: 1,
        marginBottom: theme.spacing.md,
    },
    chatContent: {
        paddingBottom: theme.spacing.md,
    },
    messageContainer: {
        marginBottom: theme.spacing.md,
        maxWidth: '80%',
    },
    userMessage: {
        alignSelf: 'flex-end',
    },
    assistantMessage: {
        alignSelf: 'flex-start',
    },
    messageBubble: {
        padding: theme.spacing.md,
        backgroundColor: theme.colors.surface,
    },
    userMessageBubble: {
        backgroundColor: theme.colors.primary,
    },
    inputArea: {
        alignItems: 'center',
        paddingVertical: theme.spacing.xl,
        gap: theme.spacing.md,
    },
    recordingIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
    },
    recordingDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#ff4444',
    },
    micButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    micButtonActive: {
        backgroundColor: '#ff4444',
    },
    micIcon: {
        fontSize: 40,
    },
});
