// user_context.jsx
import React, {
  createContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
const API_KEY = import.meta.env.VITE_API_KEY_CARTESIA;
import { CartesiaClient } from "@cartesia/cartesia-js";
import run from "../gemini_api";
import { speakElevenLabs } from "../tts";

export const dataContext = createContext();

const LOCAL_STORAGE_KEY = "chatHistory";

const saveConversationsToLocal = (conversations) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(conversations));
  } catch (e) {
    console.error("Gagal Menyimpan ke Penyimpanan Lokal:", e);
  }
};

const getConversationsFromLocal = () => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Gagal Mengambil dari Penyimpanan Lokal:", e);
    return [];
  }
};

function UserContext({ children }) {
  const [speaking, setSpeaking] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [conversation, setConversation] = useState([]);
  const [lastPrompt, setLastPrompt] = useState("");
  const [lastResponse, setLastResponse] = useState("");
  const [animation, setAnimation] = useState("Idleper");
  const [isListening, setIsListening] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState(null);
  const [selectedCharacterName, setSelectedCharacterName] = useState(null);
  const sessionIdRef = useRef(Date.now().toString());
  const [history, setHistory] = useState([]);

  const cartesiaWsRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioContextRef = useRef(null);
  const processorRef = useRef(null);
  const sourceRef = useRef(null);
  const muteGainRef = useRef(null);

  const loadConversationFromHistory = useCallback((sessionId) => {
    try {
      const data = getConversationsFromLocal();
      const conv = data
        .filter((item) => item.sessionId === sessionId)
        .sort((a, b) => a.timestamp - b.timestamp)
        .flatMap((item) => [
          { type: "user", content: item.prompt },
          { type: "ai", content: item.response },
        ]);

      setConversation(conv);
      if (conv.length > 0) {
        const lastUser = conv.filter((c) => c.type === "user").at(-1)?.content;
        const lastAi = conv.filter((c) => c.type === "ai").at(-1)?.content;
        setLastPrompt(lastUser || "");
        setLastResponse(lastAi || "");
      }
      sessionIdRef.current = sessionId;
    } catch (err) {
      console.error("Failed to load session:", err);
    }
  }, []);

  const refreshHistory = useCallback(() => {
    try {
      const data = getConversationsFromLocal();
      const uniqueSessions = Object.values(
        data.reduce((acc, current) => {
          if (
            !acc[current.sessionId] ||
            acc[current.sessionId].timestamp < current.timestamp
          ) {
            acc[current.sessionId] = current;
          }
          return acc;
        }, {})
      ).sort((a, b) => b.timestamp - a.timestamp);
      setHistory(uniqueSessions);
    } catch (error) {
      console.error("ERROR refreshing history:", error);
      setHistory([]);
    }
  }, []);

  useEffect(() => {
    refreshHistory();
  }, [refreshHistory]);

  useEffect(() => {
    if (selectedCharacterName) {
      const lower = selectedCharacterName.toLowerCase();
      if (lower === "jaka" || lower === "pak walid") {
        setAnimation("Idlelaki");
      } else {
        setAnimation("Idleper");
      }
    }
  }, [selectedCharacterName]);

  const speak = useCallback(
    async (text) => {
      setSpeaking(true);
      try {
        await speakElevenLabs(text, selectedCharacterName);
      } catch (error) {
        console.error("TTS playback failed:", error);
      } finally {
        setSpeaking(false);
        const isMale =
          selectedCharacterName === "Jaka" ||
          selectedCharacterName === "Pak Walid";
        setAnimation(isMale ? "Idlelaki" : "Idleper");
      }
    },
    [selectedCharacterName]
  );

  const aiResponse = useCallback(
    async (inputPrompt) => {
      const lowerPrompt = inputPrompt.toLowerCase();
      const checkTimeKeywords = [
        "jam berapa",
        "pukul berapa",
        "sekarang jam",
        "tanggal berapa",
        "hari ini hari apa",
        "hari apa sekarang",
      ];

      const saveToLocal = (userPrompt, aiAnswer) => {
        const existingHistory = getConversationsFromLocal();
        const newEntry = {
          sessionId: sessionIdRef.current,
          prompt: userPrompt,
          response: aiAnswer,
          timestamp: Date.now(),
        };
        saveConversationsToLocal([...existingHistory, newEntry]);
        refreshHistory();
      };

      if (checkTimeKeywords.some((keyword) => lowerPrompt.includes(keyword))) {
        const now = new Date();
        const waktu = now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const tanggal = now.toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        });
        const jawaban = `Sekarang hari ${tanggal}, pukul ${waktu}.`;

        setConversation((prev) => [
          ...prev,
          { type: "user", content: inputPrompt },
          { type: "ai", content: jawaban },
        ]);
        setLastPrompt(inputPrompt);
        setLastResponse(jawaban);
        setPrompt(inputPrompt);
        setResponse(jawaban);
        await speak(jawaban);
        saveToLocal(inputPrompt, jawaban);
        return;
      }

      try {
        const aiText = await run(inputPrompt, {
          characterName: selectedCharacterName,
        });
        setConversation((prev) => [
          ...prev,
          { type: "user", content: inputPrompt },
          { type: "ai", content: aiText },
        ]);
        setLastPrompt(inputPrompt);
        setLastResponse(aiText);
        setPrompt(inputPrompt);
        setResponse(aiText);

        await speak(aiText);
        saveToLocal(inputPrompt, aiText);
      } catch (error) {
        console.error("AI response error:", error);
        const fallback =
          error.message?.includes("503") ||
          error.message?.includes("overloaded")
            ? "Maaf, model AI sedang sibuk. Silakan coba lagi sebentar lagi."
            : "Maaf, saya tidak bisa merespons saat ini. Ada masalah teknis.";

        setConversation((prev) => [...prev, { type: "ai", content: fallback }]);
        setResponse(fallback);
        await speak(fallback);
        setSpeaking(false);
        const isMale =
          selectedCharacterName === "Jaka" ||
          selectedCharacterName === "Pak Walid";
        setAnimation(isMale ? "Idlelaki" : "Idleper");
      }
    },
    [selectedCharacterName, speak, refreshHistory]
  );

  const _cleanupAudioResources = useCallback(() => {
    try {
      if (processorRef.current) {
        try {
          processorRef.current.onaudioprocess = null;
        } catch {
          //
        }
        try {
          processorRef.current.disconnect();
        } catch {
          //
        }
        processorRef.current = null;
      }

      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect();
        } catch {
          //
        }
        sourceRef.current = null;
      }

      if (audioContextRef.current) {
        try {
          audioContextRef.current.close();
        } catch {
          console.error("Error closing AudioContext");
        }
        audioContextRef.current = null;
      }

      if (mediaStreamRef.current) {
        try {
          mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        } catch {
          //
        }
        mediaStreamRef.current = null;
      }

      if (muteGainRef.current) {
        try {
          muteGainRef.current.disconnect();
        } catch {
          //
        }
        muteGainRef.current = null;
      }
    } catch (e) {
      console.error("_cleanupAudioResources error:", e);
    }
  }, []);

  const _cleanupWs = useCallback(() => {
    try {
      const ws = cartesiaWsRef.current;
      if (!ws) return;

      try {
        if (typeof ws.finalize === "function") {
          ws.finalize();
        } else if (typeof ws.disconnect === "function") {
          ws.disconnect();
        }
      } catch (e) {
        console.warn("Error while closing STT websocket:", e);
      }

      cartesiaWsRef.current = null;
    } catch (e) {
      console.error("_cleanupWs error:", e);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (
      !isListening &&
      !mediaStreamRef.current &&
      !audioContextRef.current &&
      !cartesiaWsRef.current
    ) {
      setIsListening(false);
      setSpeaking(false);
      const isMale =
        selectedCharacterName === "Jaka" ||
        selectedCharacterName === "Pak Walid";
      setAnimation(isMale ? "Idlelaki" : "Idleper");
      return;
    }

    _cleanupWs();
    _cleanupAudioResources();

    setIsListening(false);
    setSpeaking(false);
    const isMale =
      selectedCharacterName === "Jaka" || selectedCharacterName === "Pak Walid";
    setAnimation(isMale ? "Idlelaki" : "Idleper");
  }, [selectedCharacterName, isListening, _cleanupAudioResources, _cleanupWs]);

  const startRecording = useCallback(async () => {
    if (isListening) {
      console.warn("Perekaman sudah berjalan.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const client = new CartesiaClient({
        apiKey: API_KEY,
      });
      const sttWs = client.stt.websocket({
        model: "ink-whisper",
        language: "id",
        encoding: "pcm_s16le",
        sampleRate: 16000,
      });
      cartesiaWsRef.current = sttWs;
      let finalTranscript = "";

      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = audioContext;

      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;

      const processor = audioContext.createScriptProcessor(1024, 1, 1);
      processorRef.current = processor;

      const muteGain = audioContext.createGain();
      muteGain.gain.value = 0;
      muteGainRef.current = muteGain;

      const convertFloat32To16BitPCM = (input) => {
        const dataLength = input.length;
        const result = new Int16Array(dataLength);
        for (let i = 0; i < dataLength; i++) {
          const s = Math.max(-1, Math.min(1, input[i]));
          result[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        return result.buffer;
      };

      processor.onaudioprocess = (event) => {
        try {
          const float32Data = event.inputBuffer.getChannelData(0);
          const pcm16Data = convertFloat32To16BitPCM(float32Data);

          if (
            cartesiaWsRef.current &&
            typeof cartesiaWsRef.current.send === "function"
          ) {
            try {
              cartesiaWsRef.current.send(pcm16Data);
            } catch (e) {
              console.error("Error sending audio chunk:", e);
            }
          }
        } catch (e) {
          console.error("Error in onaudioprocess:", e);
        }
      };

      source.connect(processor);
      processor.connect(muteGain);
      muteGain.connect(audioContext.destination);

      sttWs.onMessage((result) => {
        if (!result) return;
        if (result.type === "transcript" && result.text) {
          setPrompt(result.text);
          if (result.isFinal) {
            finalTranscript += result.text + " ";
          }
        } else if (result.type === "flush_done") {
          const trimmed = finalTranscript.trim();
          if (trimmed.length > 0) {
            aiResponse(trimmed);
          }
          _cleanupWs();
          _cleanupAudioResources();
          setPrompt("");
          setIsListening(false);
        } else if (result.type === "error") {
          console.error("Cartesia STT Error:", result.message);
          _cleanupWs();
          _cleanupAudioResources();
          setIsListening(false);
        }
      });

      setIsListening(true);
      setPrompt("");
    } catch (error) {
      console.error("Gagal mengakses mikrofon atau Cartesia:", error);
      _cleanupWs();
      _cleanupAudioResources();

      if (
        window.Android &&
        typeof window.Android.requestMicrophonePermission === "function"
      ) {
        window.Android.requestMicrophonePermission();
      }
    }
  }, [API_KEY, aiResponse, _cleanupAudioResources, _cleanupWs, isListening]);
  
  const startNewSession = useCallback(() => {
    stopRecording();
    setConversation([]);
    setPrompt("");
    setResponse("");
    setLastPrompt("");
    setLastResponse("");
    sessionIdRef.current = Date.now().toString();
    refreshHistory();
  }, [stopRecording, refreshHistory]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopRecording();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
  }, [stopRecording]);

  const value = {
    speaking,
    setSpeaking,
    prompt,
    setPrompt,
    response,
    setResponse,
    conversation,
    setConversation,
    lastPrompt,
    lastResponse,
    animation,
    setAnimation,
    isListening,
    setIsListening,
    startRecording,
    stopRecording,
    selectedCharacterName,
    setSelectedCharacterName,
    selectedBackground,
    setSelectedBackground,
    user: null,
    sessionId: sessionIdRef.current,
    history,
    refreshHistory,
    loadConversationFromHistory,
    startNewSession,
  };

  return <dataContext.Provider value={value}>{children}</dataContext.Provider>;
}

export default UserContext;