/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface SoundContextType {
  isMuted: boolean;
  toggleMute: () => void;
  playSound: (type: 'CLICK' | 'CORRECT' | 'WRONG' | 'CELEBRATE' | 'REWARD' | 'DRAG' | 'UNLOCK' | 'POP' | 'STAR' | 'STREAK', streakVal?: number) => void;
  isMusicPlaying: boolean;
  toggleMusic: () => void;
  masterVolume: number;
  setMasterVolume: (volume: number) => void;
  musicVolume: number;
  setMusicVolume: (volume: number) => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(() => {
    try {
      const saved = localStorage.getItem('sound_muted');
      return saved ? JSON.parse(saved) : true; // Default to true (muted by default)
    } catch {
      return true;
    }
  });

  const [isMusicPlaying, setIsMusicPlaying] = useState(() => {
    try {
      const saved = localStorage.getItem('music_playing');
      return saved ? JSON.parse(saved) : false; // Default to false (muted/disabled by default)
    } catch {
      return false;
    }
  });

  const [masterVolume, setMasterVolumeState] = useState(() => {
    try {
      const saved = localStorage.getItem('master_volume');
      return saved ? parseFloat(saved) : 0.8;
    } catch {
      return 0.8;
    }
  });

  const [musicVolume, setMusicVolumeState] = useState(() => {
    try {
      const saved = localStorage.getItem('music_volume');
      return saved ? parseFloat(saved) : 0.8;
    } catch {
      return 0.8;
    }
  });

  const [audioCtx, setAudioCtx] = useState<AudioContext | null>(null);

  const setMasterVolume = (v: number) => {
    const val = Math.min(Math.max(v, 0), 1);
    setMasterVolumeState(val);
    try {
      localStorage.setItem('master_volume', val.toString());
    } catch (e) {
      console.warn(e);
    }
  };

  const setMusicVolume = (v: number) => {
    const val = Math.min(Math.max(v, 0), 1);
    setMusicVolumeState(val);
    try {
      localStorage.setItem('music_volume', val.toString());
    } catch (e) {
      console.warn(e);
    }
  };

  // Sync mute and music states
  useEffect(() => {
    try {
      localStorage.setItem('sound_muted', JSON.stringify(isMuted));
    } catch {}
  }, [isMuted]);

  useEffect(() => {
    try {
      localStorage.setItem('music_playing', JSON.stringify(isMusicPlaying));
    } catch {}
  }, [isMusicPlaying]);


  // Soft Background Music Loop
  useEffect(() => {
    if (!isMusicPlaying || isMuted || !audioCtx) return;

    let timerId: any = null;
    let index = 0;
    // Cute Pentatonic chime frequencies
    const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25, 783.99];
    const pattern = [0, 2, 4, 3, 5, 4, 6, 7];

    const playNextNote = () => {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const now = audioCtx.currentTime;
      const noteFreq = notes[pattern[index % pattern.length]];
      
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.frequency.setValueAtTime(noteFreq, now);
        // Ultra-low background volume (0.005) scaled by master volume & music volume settings
        const finalVol = 0.005 * musicVolume * masterVolume;
        gain.gain.setValueAtTime(finalVol, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.00001, finalVol * 0.02), now + 2.5);
        
        osc.start(now);
        osc.stop(now + 2.6);
        
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      } catch (e) {
        console.warn('Music playback issue:', e);
      }
      
      index++;
      timerId = setTimeout(playNextNote, 1800);
    };

    timerId = setTimeout(playNextNote, 1500);

    return () => {
      if (timerId) clearTimeout(timerId);
    };
  }, [isMusicPlaying, isMuted, audioCtx, musicVolume, masterVolume]);

  const toggleMute = () => setIsMuted(prev => !prev);
  const toggleMusic = () => setIsMusicPlaying(prev => !prev);

  // Initialize audio context on first interaction
  useEffect(() => {
    const handleInit = () => {
      if (!audioCtx) {
        setAudioCtx(new (window.AudioContext || (window as any).webkitAudioContext)());
      }
    };
    window.addEventListener('mousedown', handleInit);
    window.addEventListener('touchstart', handleInit);
    return () => {
      window.removeEventListener('mousedown', handleInit);
      window.removeEventListener('touchstart', handleInit);
    };
  }, [audioCtx]);

  const playSound = useCallback((type: string, streakVal?: number) => {
    if (isMuted || !audioCtx) return;
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    
    const createOsc = (freq: number, startTime: number, duration: number, type: OscillatorType = 'sine', gainVal = 0.1) => {
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.frequency.setValueAtTime(freq, startTime);
        const activeGain = gainVal * masterVolume;
        gain.gain.setValueAtTime(activeGain, startTime);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, activeGain * 0.01), startTime + duration);
        
        osc.start(startTime);
        osc.stop(startTime + duration);
        
        // Cleanup connections
        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };
      } catch (e) {
        console.warn('Audio play failed', e);
      }
    };


    switch (type) {
      case 'CLICK':
        createOsc(400, now, 0.1);
        break;
      case 'CORRECT':
        [523.25, 659.25, 783.99].forEach((f, i) => {
          createOsc(f, now + i * 0.08, 0.2, 'triangle', 0.05);
        });
        window.dispatchEvent(new CustomEvent('correct-answer'));
        break;
      case 'WRONG':
        createOsc(150, now, 0.3, 'sine', 0.1);
        break;
      case 'CELEBRATE':
        // A more complex celebratory fanfare
        [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50, 1318.51].forEach((f, i) => {
          const startTime = now + i * 0.12;
          const duration = i === 6 ? 0.8 : 0.2;
          const gain = i === 6 ? 0.08 : 0.05;
          createOsc(f, startTime, duration, 'triangle', gain);
          // Add a lower harmony for the final note
          if (i === 6) {
            createOsc(f / 2, startTime, duration, 'sine', 0.03);
          }
        });
        break;
      case 'POP':
        createOsc(600, now, 0.05, 'sine', 0.1);
        break;
      case 'DRAG':
        // A soft, pleasing sliding pluck sound for dragging and hovering
        createOsc(440, now, 0.06, 'sine', 0.08);
        [480, 520].forEach((freq, idx) => {
          setTimeout(() => {
            if (audioCtx && !isMuted) {
              const insideNow = audioCtx.currentTime;
              createOsc(freq, insideNow, 0.06, 'sine', 0.05);
            }
          }, (idx + 1) * 30);
        });
        break;
      case 'STAR':
        createOsc(800, now, 0.2, 'sine', 0.05);
        break;
      case 'UNLOCK':
        createOsc(400, now, 0.3, 'sine', 0.1);
        break;
      case 'STREAK': {
        const s = Math.min(Math.max(streakVal || 1, 1), 5);
        const freqs = [261.63, 329.63, 392.00, 523.25, 659.25];
        const pitch = freqs[s - 1] || 659.25;
        createOsc(pitch, now, 0.22, 'triangle', 0.08);
        createOsc(pitch * 1.5, now + 0.06, 0.25, 'sine', 0.06);
        if (s >= 3) {
          createOsc(pitch * 2.0, now + 0.12, 0.30, 'sine', 0.04);
        }
        if (s >= 5) {
          [880, 1046.50, 1318.51].forEach((sparkleFreq, i) => {
            createOsc(sparkleFreq, now + 0.18 + i * 0.06, 0.40, 'sine', 0.03);
          });
        }
        break;
      }
    }
  }, [isMuted, audioCtx, masterVolume]);

  return (
    <SoundContext.Provider value={{ 
      isMuted, 
      toggleMute, 
      playSound: playSound as any, 
      isMusicPlaying, 
      toggleMusic,
      masterVolume,
      setMasterVolume,
      musicVolume,
      setMusicVolume
    }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used within SoundProvider');
  return context;
};
