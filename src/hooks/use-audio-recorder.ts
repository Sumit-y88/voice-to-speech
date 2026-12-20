"use client";

import * as React from "react";
import {
  getSupportedAudioMimeType,
  mapMicrophoneError,
} from "@/lib/audio/audio-validation";

export type RecorderStatus =
  | "idle"
  | "requesting"
  | "recording"
  | "paused"
  | "recorded"
  | "error";

export interface UseAudioRecorderResult {
  status: RecorderStatus;
  duration: number;
  audioBlob: Blob | null;
  audioUrl: string | null;
  mimeType: string;
  extension: string;
  audioLevel: number;
  error: string | null;
  startRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  cancelRecording: () => void;
  resetRecording: () => void;
}

export function useAudioRecorder(): UseAudioRecorderResult {
  const [status, setStatus] = React.useState<RecorderStatus>("idle");
  const [duration, setDuration] = React.useState(0);
  const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null);
  const [mimeType, setMimeType] = React.useState("audio/webm");
  const [extension, setExtension] = React.useState("webm");
  const [audioLevel, setAudioLevel] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const chunksRef = React.useRef<BlobPart[]>([]);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const audioUrlRef = React.useRef<string | null>(null);

  // Audio level metering refs
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const analyserRef = React.useRef<AnalyserNode | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const cancelledRef = React.useRef(false);

  const stopTimer = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopMetering = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevel(0);
  }, []);

  const stopMediaTracks = React.useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const revokeAudioUrl = React.useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
  }, []);

  const cleanupHardware = React.useCallback(() => {
    stopTimer();
    stopMetering();
    stopMediaTracks();
  }, [stopTimer, stopMetering, stopMediaTracks]);

  // Ensure all media tracks, timers, and object URLs are released on unmount
  React.useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors during unmount
        }
      }
      cleanupHardware();
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, [cleanupHardware]);

  const startTimer = React.useCallback(() => {
    stopTimer();
    timerRef.current = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
  }, [stopTimer]);

  const startMetering = React.useCallback(
    (stream: MediaStream) => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        audioContextRef.current = ctx;
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;
          setAudioLevel(Math.min(1, avg / 90));
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch {
        // Metering is purely visual; never block recording if AudioContext fails
      }
    },
    []
  );

  const startRecording = React.useCallback(async () => {
    setError(null);
    cancelledRef.current = false;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setStatus("error");
      setError(
        "Audio recording is not supported in this browser. Please upload an audio file instead."
      );
      return;
    }

    const supported = getSupportedAudioMimeType();
    if (!supported) {
      setStatus("error");
      setError(
        "MediaRecorder is not supported in this browser. Please upload an audio file instead."
      );
      return;
    }

    revokeAudioUrl();
    setAudioBlob(null);
    setDuration(0);
    chunksRef.current = [];
    setStatus("requesting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const options = supported.mimeType
        ? { mimeType: supported.mimeType }
        : undefined;
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      const resolvedMime =
        recorder.mimeType || supported.mimeType || "audio/webm";
      setMimeType(resolvedMime);
      setExtension(supported.extension);

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        cleanupHardware();
        setStatus("error");
        setError("An unexpected recording error occurred. Please try again.");
      };

      recorder.onstop = () => {
        cleanupHardware();
        if (cancelledRef.current) {
          chunksRef.current = [];
          return;
        }
        const finalMime = recorder.mimeType || resolvedMime;
        const blob = new Blob(chunksRef.current, { type: finalMime });
        chunksRef.current = [];

        if (blob.size === 0) {
          setStatus("error");
          setError("No audio was captured. Please check your microphone.");
          return;
        }

        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioBlob(blob);
        setAudioUrl(url);
        setStatus("recorded");
      };

      recorder.start(250);
      startTimer();
      startMetering(stream);
      setStatus("recording");
    } catch (err) {
      cleanupHardware();
      setStatus("error");
      setError(mapMicrophoneError(err));
    }
  }, [cleanupHardware, revokeAudioUrl, startMetering, startTimer]);

  const pauseRecording = React.useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "recording") {
      recorder.pause();
      stopTimer();
      setAudioLevel(0);
      setStatus("paused");
    }
  }, [stopTimer]);

  const resumeRecording = React.useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "paused") {
      recorder.resume();
      startTimer();
      setStatus("recording");
    }
  }, [startTimer]);

  const stopRecording = React.useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      cancelledRef.current = false;
      recorder.stop();
    }
  }, []);

  const cancelRecording = React.useCallback(() => {
    cancelledRef.current = true;
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      cleanupHardware();
    }
    chunksRef.current = [];
    revokeAudioUrl();
    setAudioBlob(null);
    setDuration(0);
    setError(null);
    setStatus("idle");
  }, [cleanupHardware, revokeAudioUrl]);

  const resetRecording = React.useCallback(() => {
    cancelRecording();
  }, [cancelRecording]);

  return {
    status,
    duration,
    audioBlob,
    audioUrl,
    mimeType,
    extension,
    audioLevel,
    error,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
    resetRecording,
  };
}
