'use client';

import {
  Captions,
  ChevronLeft,
  ChevronRight,
  Layers,
  Maximize,
  Minimize,
  Pause,
  Play,
  Server,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerStatus } from './types';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const mm = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes);
  const ss = String(secs).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

function useVideoTime(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const [time, setTime] = useState({ current: 0, duration: 0, buffered: 0 });
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const update = () => {
      const buffered =
        video.buffered.length > 0 ? video.buffered.end(video.buffered.length - 1) : 0;
      setTime({ current: video.currentTime, duration: video.duration || 0, buffered });
    };
    video.addEventListener('timeupdate', update);
    video.addEventListener('durationchange', update);
    video.addEventListener('progress', update);
    update();
    return () => {
      video.removeEventListener('timeupdate', update);
      video.removeEventListener('durationchange', update);
      video.removeEventListener('progress', update);
    };
  }, [videoRef]);
  return time;
}

export interface ControlsProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  viewportRef: React.RefObject<HTMLElement | null>;
  status: PlayerStatus;
  hasPrevEpisode: boolean;
  hasNextEpisode: boolean;
  onPrevEpisode: () => void;
  onNextEpisode: () => void;
  showEpisodesButton: boolean;
  showSourcesButton: boolean;
  onToggleEpisodes: () => void;
  onToggleSources: () => void;
  episodesOpen: boolean;
  sourcesOpen: boolean;
}

export function Controls({
  videoRef,
  viewportRef,
  status,
  hasPrevEpisode,
  hasNextEpisode,
  onPrevEpisode,
  onNextEpisode,
  showEpisodesButton,
  showSourcesButton,
  onToggleEpisodes,
  onToggleSources,
  episodesOpen,
  sourcesOpen,
}: ControlsProps) {
  const { current, duration, buffered } = useVideoTime(videoRef);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const subtitleInput = useRef<HTMLInputElement>(null);
  const uploadedTrack = useRef<HTMLTrackElement | null>(null);

  useEffect(
    () => () => {
      const track = uploadedTrack.current;
      if (track) {
        URL.revokeObjectURL(track.src);
        track.remove();
        uploadedTrack.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      setMuted(video.muted);
      setVolume(video.volume);
    };
    video.addEventListener('volumechange', sync);
    sync();
    return () => video.removeEventListener('volumechange', sync);
  }, [videoRef]);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }, [videoRef]);

  const seek = useCallback(
    (value: number) => {
      const video = videoRef.current;
      if (video && Number.isFinite(video.duration)) video.currentTime = value;
    },
    [videoRef],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (video) video.muted = !video.muted;
  }, [videoRef]);

  const changeVolume = useCallback(
    (value: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.volume = value;
      video.muted = value === 0;
    },
    [videoRef],
  );

  const toggleFullscreen = useCallback(() => {
    const container = viewportRef.current;
    if (!container) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void container.requestFullscreen();
  }, [viewportRef]);

  const toggleCaptions = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const next = !captionsOn;
    setCaptionsOn(next);
    const available = Array.from(video.textTracks).filter(
      (track) => track.kind === 'subtitles' || track.kind === 'captions',
    );
    const selected =
      uploadedTrack.current?.track ??
      available.find((track) => track.language.startsWith('en')) ??
      available[0];
    for (const track of available) {
      track.mode = next && track === selected ? 'showing' : 'disabled';
    }
  }, [videoRef, captionsOn]);

  const addExternalSubs = useCallback(
    (file: File) => {
      const video = videoRef.current;
      if (!video) return;
      const previous = uploadedTrack.current;
      if (previous) {
        URL.revokeObjectURL(previous.src);
        previous.remove();
      }
      const track = document.createElement('track');
      track.kind = 'subtitles';
      track.label = file.name;
      track.src = URL.createObjectURL(file);
      video.appendChild(track);
      uploadedTrack.current = track;
      for (const textTrack of Array.from(video.textTracks)) {
        if (textTrack.kind === 'captions' || textTrack.kind === 'subtitles') {
          textTrack.mode = textTrack === track.track ? 'showing' : 'disabled';
        }
      }
      setCaptionsOn(true);
    },
    [videoRef],
  );

  const seekDuration = Number.isFinite(duration) ? duration : 0;
  const isPlaying = status === 'playing';

  return (
    <div className="pointer-events-none absolute inset-0">
      <div className="player-console video-chrome pointer-events-auto absolute inset-x-0 bottom-0 z-controls flex flex-col gap-2">
        <input
          type="range"
          min={0}
          max={seekDuration}
          step={0.1}
          value={Math.min(current, seekDuration)}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label={'Seek'}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
          style={{
            backgroundImage: `linear-gradient(to right, var(--primary) ${((current / (seekDuration || 1)) * 100).toFixed(2)}%, rgba(255,255,255,0.35) ${((buffered / (seekDuration || 1)) * 100).toFixed(2)}%, rgba(255,255,255,0.15) ${((buffered / (seekDuration || 1)) * 100).toFixed(2)}%)`,
          }}
        />
        <div className="player-actions text-white">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="player-button player-play"
          >
            {isPlaying ? (
              <Pause size={20} className="fill-current" />
            ) : (
              <Play size={20} className="fill-current" />
            )}
          </button>

          <span className="player-time tabular-nums text-xs font-medium text-white/80">
            {formatTime(current)} / {formatTime(duration)}
          </span>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="player-button player-fullscreen"
          >
            {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
          <div className="player-secondary">
            {hasPrevEpisode ? (
              <button
                type="button"
                onClick={onPrevEpisode}
                aria-label={'Previous episode'}
                className="player-button"
              >
                <ChevronLeft size={18} />
              </button>
            ) : null}
            {hasNextEpisode ? (
              <button
                type="button"
                onClick={onNextEpisode}
                aria-label={'Next episode'}
                className="player-button"
              >
                <ChevronRight size={18} />
              </button>
            ) : null}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted || volume === 0 ? 'Unmute' : 'Mute'}
              className="player-button"
            >
              {muted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              onChange={(event) => changeVolume(Number(event.target.value))}
              aria-label={'Volume'}
              className="hidden h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/25 accent-white sm:block"
            />

            <button
              type="button"
              onClick={toggleCaptions}
              aria-pressed={captionsOn}
              aria-label={'Subtitles'}
              className={`player-button ${captionsOn ? 'text-white' : 'text-white/50'}`}
            >
              <Captions size={18} />
            </button>
            <button
              type="button"
              className="player-button"
              aria-label="Upload subtitles (.vtt)"
              onClick={() => subtitleInput.current?.click()}
            >
              <Upload size={18} aria-hidden="true" />
            </button>
            <input
              ref={subtitleInput}
              type="file"
              accept=".vtt,text/vtt"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) addExternalSubs(file);
                event.target.value = '';
              }}
            />
            {showEpisodesButton ? (
              <button
                type="button"
                onClick={onToggleEpisodes}
                aria-expanded={episodesOpen}
                aria-label={'Episode'}
                className={`player-button ${episodesOpen ? 'text-white' : 'text-white/70'}`}
              >
                <Layers size={18} />
              </button>
            ) : null}
            {showSourcesButton ? (
              <button
                type="button"
                onClick={onToggleSources}
                aria-expanded={sourcesOpen}
                aria-label={'Source'}
                className={`player-button ${sourcesOpen ? 'text-white' : 'text-white/70'}`}
              >
                <Server size={18} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
