import { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import type { Language } from '../types.ts';
import { UI_STRINGS } from '../i18n/translations.ts';

interface VoiceIngredientButtonProps {
  lang: Language;
  onTranscript: (words: string[]) => void;
}

interface SpeechRecognitionResultEventLike {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function VoiceIngredientButton({ lang, onTranscript }: VoiceIngredientButtonProps) {
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const t = UI_STRINGS[lang];

  const handleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setNotice(
        lang === 'hi'
          ? 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया नीचे टाइप करें या चिप चुनें।'
          : 'Voice input is not supported in this browser. Please type or tap ingredients below.'
      );
      setTimeout(() => setNotice(null), 4000);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setListening(true);
      setNotice(null);

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        const tokens = transcript
          .split(/,|and|aur|और|\s+/)
          .map((w) => w.trim())
          .filter((w) => w.length > 1);
        if (tokens.length > 0) {
          onTranscript(tokens);
        }
      };

      recognition.onerror = () => {
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={handleVoice}
        className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
          listening
            ? 'bg-[#C2410C] text-white border-[#C2410C]'
            : 'bg-white text-[#1F241F] border-[#E6DFD3] hover:bg-[#F5F1E8]'
        }`}
      >
        {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#C2410C]" />}
        <span>{listening ? t.listening : t.speakIngredients}</span>
      </button>
      {notice && <span className="text-xs text-[#C2410C] mt-1">{notice}</span>}
    </div>
  );
}
