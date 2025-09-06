const XI_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const VOICE_IDS = {
  "Angel": import.meta.env.VITE_ELEVENLABS_VOICE_ID_ANGEL,
  "Jaka": import.meta.env.VITE_ELEVENLABS_VOICE_ID_JAKA,
  "Bu Sopia": import.meta.env.VITE_ELEVENLABS_VOICE_ID_ANGEL,
  "Pak Walid": import.meta.env.VITE_ELEVENLABS_VOICE_ID_WALID,
};

function cleanTextForTTS(text) {
  return text
    .replace(/[\u{1F600}-\u{1F6FF}]/gu, '')
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')
    .replace(/[\u{1F700}-\u{1F77F}]/gu, '')
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\?/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const speakElevenLabs = async (text, characterName = "Angel") => {
  if (!text) return;

  const voiceId = VOICE_IDS[characterName] || VOICE_IDS["Angel"];
  const cleanText = cleanTextForTTS(text);

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": XI_API_KEY,
      },
      body: JSON.stringify({
        text: cleanText,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`ElevenLabs API Error (${response.status}): ${errorText}`);
      throw new Error(`TTS failed: ${response.status} - ${errorText}`);
    }

    const audioBlob = await response.blob();
    
   
    if (!window.AudioContext && !window.webkitAudioContext) {
      console.error("Web Audio API is not supported in this browser.");
      return;
    }
    
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const arrayBuffer = await audioBlob.arrayBuffer();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;


    let playbackRate = 1.0;
    if (characterName === "Bu Sopia") {
      playbackRate = 0.9; 
    } else if (characterName === "Angel") {
      playbackRate = 1.1; 
    }
    
    source.playbackRate.value = playbackRate;
    source.connect(audioContext.destination);

    return new Promise((resolve) => {
      source.onended = () => {
        resolve();
      };
      source.start(0);
    });

  } catch (err) {
    console.error("TTS fetch failed:", err.message || err);
    return;
  }
};