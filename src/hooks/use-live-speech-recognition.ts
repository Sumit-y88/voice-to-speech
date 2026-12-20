"use client";

import * as React from "react";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function useLiveSpeechRecognition() {
  const [isSupported] = React.useState(
    () => getSpeechRecognitionCtor() !== null
  );
  const [isListening, setIsListening] = React.useState(false);
  const [finalText, setFinalText] = React.useState("");
  const [interimText, setInterimText] = React.useState("");
  const [duration, setDuration] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  const recognitionRef = React.useRef<SpeechRecognitionInstanceLike | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTimer = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      stopTimer();
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [stopTimer]);

  const start = React.useCallback(
    (lang = "en-US") => {
      setError(null);
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError(
          "Live streaming dictation is not supported in this browser. Use Chrome or Edge, or use Record Audio."
        );
        return;
      }

      try {
        const recognition = new Ctor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = lang;

        recognition.onresult = (event) => {
          let addedFinal = "";
          let currentInterim = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const res = event.results[i];
            const chunk = res[0]?.transcript ?? "";
            if (res.isFinal) {
              addedFinal += `${chunk} `;
            } else {
              currentInterim += chunk;
            }
          }

          if (addedFinal) {
            setFinalText((prev) => `${prev}${addedFinal}`);
          }
          setInterimText(currentInterim);
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            setError("Microphone permission was denied for live dictation.");
          } else if (event.error !== "aborted") {
            setError(`Live dictation error: ${event.error}`);
          }
          stopTimer();
          setIsListening(false);
        };

        recognition.onend = () => {
          stopTimer();
          setIsListening(false);
          setInterimText("");
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
        stopTimer();
        timerRef.current = setInterval(() => {
          setDuration((prev) => prev + 1);
        }, 1000);
      } catch {
        setError("Could not start live dictation.");
        stopTimer();
        setIsListening(false);
      }
    },
    [stopTimer]
  );

  const stop = React.useCallback(() => {
    stopTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    setIsListening(false);
    setInterimText("");
  }, [stopTimer]);

  const reset = React.useCallback(() => {
    stop();
    setFinalText("");
    setInterimText("");
    setDuration(0);
    setError(null);
  }, [stop]);

  return {
    isSupported,
    isListening,
    finalText,
    interimText,
    duration,
    error,
    start,
    stop,
    reset,
  };
}
