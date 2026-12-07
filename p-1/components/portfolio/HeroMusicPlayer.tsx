"use client";

import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { VolumeHighIcon, VolumeLowIcon } from "@hugeicons/core-free-icons";
import ElasticSlider from "@/components/portfolio/ElasticSlider";
import { HERO_TRACKS, HeroSynthEngine } from "@/lib/hero-music-engine";
import "./HeroMusicPlayer.css";

function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function HeroMusicPlayer() {
  const engineRef = useRef<HeroSynthEngine | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(65);
  const [playback, setPlayback] = useState({
    trackIndex: 0,
    elapsed: 0,
  });

  const currentTrack = HERO_TRACKS[playback.trackIndex];

  useEffect(() => {
    const engine = new HeroSynthEngine();
    engine.setVolume(65);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setPlayback((prev) => {
        const track = HERO_TRACKS[prev.trackIndex];
        const nextElapsed = prev.elapsed + 0.25;
        if (nextElapsed >= track.durationSec) {
          const nextIndex = (prev.trackIndex + 1) % HERO_TRACKS.length;
          engineRef.current?.setTrack(HERO_TRACKS[nextIndex], 0);
          return { trackIndex: nextIndex, elapsed: 0 };
        }
        return { ...prev, elapsed: nextElapsed };
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const togglePlay = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
    } else {
      engine.start(currentTrack, playback.elapsed);
      setIsPlaying(true);
    }
  };

  const switchTrack = (delta: number) => {
    const nextIndex =
      (playback.trackIndex + delta + HERO_TRACKS.length) % HERO_TRACKS.length;
    const nextTrack = HERO_TRACKS[nextIndex];
    setPlayback({ trackIndex: nextIndex, elapsed: 0 });
    if (isPlaying) {
      engineRef.current?.start(nextTrack, 0);
    } else {
      engineRef.current?.setTrack(nextTrack, 0);
    }
  };

  const handleSeek = (nextSec: number) => {
    setPlayback((prev) => ({ ...prev, elapsed: nextSec }));
  };

  const handleSeekEnd = (nextSec: number) => {
    engineRef.current?.syncElapsed(nextSec);
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolume(nextVolume);
    engineRef.current?.setVolume(nextVolume);
  };

  return (
    <div
      className="hero-music-player"
      data-playing={isPlaying ? "true" : "false"}
      role="region"
      aria-label="Ambient studio music player"
    >
      <div className="hero-music-player__top">
        <span className="hero-music-player__badge">
          <span className="hero-music-player__eq" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          {isPlaying ? "Now Playing" : "Studio Radio"}
        </span>
        <span className="hero-music-player__counter">
          {String(playback.trackIndex + 1).padStart(2, "0")} /{" "}
          {String(HERO_TRACKS.length).padStart(2, "0")}
        </span>
      </div>

      <div className="hero-music-player__main">
        <div className="hero-music-player__meta">
          <div className="hero-music-player__disc" aria-hidden="true">
            <span className="hero-music-player__disc-ring" />
          </div>
          <div className="hero-music-player__titles">
            <p className="hero-music-player__title">{currentTrack.title}</p>
            <p className="hero-music-player__subtitle">
              {currentTrack.mood} · {currentTrack.bpm} BPM
            </p>
          </div>
        </div>

        <div className="hero-music-player__controls">
          <button
            type="button"
            className="hero-music-player__btn"
            onClick={() => switchTrack(-1)}
            aria-label="Previous track"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M16 5L8 12L16 19V5Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6 5V19"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <button
            type="button"
            className="hero-music-player__btn hero-music-player__btn--play"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause music" : "Play music"}
          >
            {isPlaying ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6.5" y="5" width="4" height="14" rx="1.2" />
                <rect x="13.5" y="5" width="4" height="14" rx="1.2" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7.5 5.6C7.5 4.8 8.4 4.3 9.1 4.7L19.1 11.1C19.7 11.5 19.7 12.5 19.1 12.9L9.1 19.3C8.4 19.7 7.5 19.2 7.5 18.4V5.6Z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="hero-music-player__btn"
            onClick={() => switchTrack(1)}
            aria-label="Next track"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M8 5L16 12L8 19V5Z"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18 5V19"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="hero-music-player__progress">
        <ElasticSlider
          className="hero-music-player__slider-wide"
          ariaLabel="Track progress"
          value={playback.elapsed}
          startingValue={0}
          maxValue={currentTrack.durationSec}
          stepSize={0.5}
          isStepped={false}
          onChange={handleSeek}
          onChangeEnd={handleSeekEnd}
          leftIcon={null}
          rightIcon={null}
          valuePosition="bubble"
          formatValue={formatTime}
          thumb
          thickness={4}
          activeThickness={8}
          restOpacity={0.85}
          maxStretch={24}
          bounce={0.45}
          trackColor="rgba(24, 24, 27, 0.12)"
          rangeColor="#18181b"
          fillContentColor="#ffffff"
          thumbColor="#ffffff"
        />
        <div className="hero-music-player__time-row">
          <span>{formatTime(playback.elapsed)}</span>
          <span>{formatTime(currentTrack.durationSec)}</span>
        </div>
      </div>

      <div className="hero-music-player__volume">
        <ElasticSlider
          className="hero-music-player__volume-slider"
          ariaLabel="Music volume"
          value={volume}
          defaultValue={65}
          startingValue={0}
          maxValue={100}
          onChange={handleVolumeChange}
          leftIcon={
            <HugeiconsIcon icon={VolumeLowIcon} size={18} strokeWidth={1.75} />
          }
          rightIcon={
            <HugeiconsIcon icon={VolumeHighIcon} size={18} strokeWidth={1.75} />
          }
          valuePosition="bubble"
          formatValue={(val) => `${Math.round(val)}%`}
          thickness={5}
          activeThickness={10}
          restOpacity={0.78}
          maxStretch={36}
          bounce={0.55}
          wheel
          trackColor="rgba(24, 24, 27, 0.14)"
          rangeColor="#18181b"
          iconColor="#52525b"
          fillContentColor="#ffffff"
        />
      </div>
    </div>
  );
}
