import axios from 'axios';
import { Platform } from 'react-native';

// Dynamic API URL based on platform
// - Android Emulator: 10.0.2.2 (special IP that maps to host machine's localhost)
// - iOS Simulator: localhost (runs on same machine)
// - Physical Device: Use your computer's IP address (192.168.29.57)
// 
// ============================================================================
// API CONFIGURATION
// ============================================================================
// IMPORTANT: Update YOUR_COMPUTER_IP below if your network IP changes
// Find your IP with: ipconfig (Windows) or ifconfig (Mac/Linux)
const YOUR_COMPUTER_IP = '172.20.10.2'; // Current IP from ipconfig - UPDATE THIS if your IP changes

// Toggle this based on what you're testing on:
// - true = Physical device (phone/tablet) - uses YOUR_COMPUTER_IP
// - false = Emulator/Simulator - uses platform-specific localhost mapping
const USE_PHYSICAL_DEVICE = true; // ⬅️ CHANGE THIS based on your testing setup

const getBaseURL = () => {
    if (USE_PHYSICAL_DEVICE) {
        // Physical device: use your computer's IP address
        return `http://${YOUR_COMPUTER_IP}:8000`;
    }

    // Emulator/Simulator mode
    if (Platform.OS === 'android') {
        // Android Emulator: 10.0.2.2 maps to host machine's localhost
        return 'http://10.0.2.2:8000';
    } else if (Platform.OS === 'ios') {
        // iOS Simulator: can use localhost directly
        return 'http://localhost:8000';
    }

    // Fallback: use actual IP
    return `http://${YOUR_COMPUTER_IP}:8000`;
};

const BASE_URL = getBaseURL();

// Log the API URL being used (helpful for debugging)
console.log(`[API] Using base URL: ${BASE_URL}`);
console.log(`[API] Platform: ${Platform.OS}`);

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 30000, // Increased timeout to 30 seconds for slower connections
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor for debugging
api.interceptors.request.use(
    (config) => {
        console.log(`[API] Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('[API] Request error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor for debugging
api.interceptors.response.use(
    (response) => {
        console.log(`[API] Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error(`[API] Response error:`, {
            message: error.message,
            url: error.config?.url,
            baseURL: error.config?.baseURL,
            code: error.code,
        });
        return Promise.reject(error);
    }
);

export interface ChatResponse {
    response: string;
}

export interface VoiceResponse {
    user_text: string;
    response_text: string;
    audio_url: string;
    error?: string;
}

export interface RandomTask {
    title: string;
    duration: number;
    has_timer: boolean;
}

export const chatWithBot = async (text: string): Promise<string> => {
    try {
        const response = await api.post<ChatResponse>('/chat', { text });
        return response.data.response;
    } catch (error) {
        console.error('Chat API Error:', error);
        throw error;
    }
};

export const sendVoiceCommand = async (videoUri: string): Promise<VoiceResponse> => {
    try {
        console.log(`[Voice API] Preparing to send voice file: ${videoUri}`);
        console.log(`[Voice API] Base URL: ${BASE_URL}`);

        // Check if URI is valid
        if (!videoUri) {
            throw new Error('No audio file URI provided');
        }

        // Use React Native FormData for file upload
        // This is more reliable than axios for file uploads in React Native
        const formData = new FormData();

        // Determine file type from URI
        const uriParts = videoUri.split('.');
        const fileType = uriParts[uriParts.length - 1];
        const fileName = `recording.${fileType}`;
        const mimeType = fileType === 'wav' ? 'audio/wav' : 'audio/m4a';

        // React Native FormData format - this is the correct format for expo-av recordings
        formData.append('file', {
            uri: videoUri,
            name: fileName,
            type: mimeType,
        } as any);

        console.log(`[Voice API] File URI: ${videoUri}`);
        console.log(`[Voice API] Sending POST request to ${BASE_URL}/voice`);

        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 minutes timeout

        try {
            // Use fetch API instead of axios for file uploads - more reliable in React Native
            const response = await fetch(`${BASE_URL}/voice`, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json',
                    // Don't set Content-Type - fetch will set it automatically with boundary
                },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            console.log(`[Voice API] Response status: ${response.status}`);

            if (!response.ok) {
                const errorText = await response.text();
                console.error(`[Voice API] Error response:`, errorText);
                throw new Error(`Backend error: ${response.status} - ${errorText}`);
            }

            const data: VoiceResponse = await response.json();

            console.log(`[Voice API] Response received:`, {
                hasAudio: !!data.audio_url,
                hasText: !!data.response_text,
            });

            // Fix the audio URL to be absolute if it's relative
            if (data.audio_url && data.audio_url.startsWith('/')) {
                data.audio_url = `${BASE_URL}${data.audio_url}`;
            }

            return data;
        } catch (fetchError: any) {
            clearTimeout(timeoutId);

            // Handle abort (timeout)
            if (fetchError.name === 'AbortError') {
                throw new Error('Request timeout - voice processing took too long. Please try again.');
            }

            // Re-throw if it's already our custom error
            if (fetchError.message && fetchError.message.startsWith('Backend error:')) {
                throw fetchError;
            }

            // Handle network errors
            if (fetchError.message && fetchError.message.includes('Network request failed')) {
                throw new Error(`Cannot connect to backend at ${BASE_URL}. Make sure:\n\n1. Backend server is running\n2. Both devices are on the same Wi-Fi network\n3. Firewall is not blocking port 8000`);
            }

            throw fetchError;
        }
    } catch (error: any) {
        console.error('[Voice API] Error details:', {
            message: error.message,
            name: error.name,
            baseURL: BASE_URL,
        });

        // Provide more helpful error message
        if (error.message && error.message.includes('Network request failed')) {
            throw new Error(`Cannot connect to backend at ${BASE_URL}. Make sure the backend server is running and accessible.`);
        } else {
            throw error;
        }
    }
};

export const getRandomTask = async (): Promise<RandomTask> => {
    try {
        const response = await api.get<RandomTask>('/random-task');
        return response.data;
    } catch (error) {
        console.error('Random Task API Error:', error);
        throw error;
    }
};

export interface TranslateResponse {
    translated_text: string;
    source_lang: string;
}

export const translateText = async (text: string, targetLang: string = 'en'): Promise<TranslateResponse> => {
    try {
        const response = await api.post<TranslateResponse>('/translate', { text, target_lang: targetLang });
        return response.data;
    } catch (error) {
        console.error('Translation API Error:', error);
        throw error;
    }
};

export default api;
