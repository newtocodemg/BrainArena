/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { UserProfile, LEVELS } from '../types';
import { GEOMETRY_LEVELS } from '../components/levels/geometry/GeometryData';
import { TOY_SORTING_LEVELS } from '../components/levels/toy_sorting/ToySortingData';
import { BIG_LITTLE_LEVELS } from '../components/levels/big_little/BigLittleData';

const INITIAL_PROFILE: UserProfile = {
  xp: 0,
  stars: 0,
  playerLevel: 1,
  currentLevel: 1,
  unlockedLevels: [1],
  completedLevels: [],
  levelStars: {},
  badges: [],
  difficulty: 'EASY',
  streak: 0,
  lastLogin: 0,
  lastClaimedDate: null,
  shownTutorials: [],
  customization: {
    mascotType: 'EXPLORER',
    bodyColor: '#60a5fa', // Default blue
    accessory: null,
  },
  skills: {
    counting: 0,
    matching: 0,
    sequencing: 0,
    comparison: 0,
    ordering: 0,
    addition: 0,
    decomposition: 0,
    logic: 0,
  },
  consecutivePerfectLevels: 0,
  levelMasteryDates: {},
  childAvatar: '🧠'
};

const STORAGE_KEY = 'number_sense_adventure_save';

export function getUpdatedBadgesWithMastery(completedLevels: number[], existingBadges: any[] = []): any[] {
  const masterBadges = [
    {
      id: "master_learner_numbers",
      title: "Master Learner: Numbers",
      icon: "🔢🌟",
      check: (ids: number[]) => ids.filter(id => id <= 8).length >= 5
    },
    {
      id: "master_learner_geometry",
      title: "Master Learner: Geometry",
      icon: "📐🟢",
      check: (ids: number[]) => ids.filter(id => id >= 11 && id <= 15).length >= 5
    },
    {
      id: "master_learner_toy_sorting",
      title: "Master Learner: Sorting",
      icon: "🧸🎨",
      check: (ids: number[]) => ids.filter(id => id >= 21 && id <= 25).length >= 5
    },
    {
      id: "master_learner_pattern_play",
      title: "Master Learner: Patterns",
      icon: "🧩🌈",
      check: (ids: number[]) => ids.filter(id => id >= 31 && id <= 35).length >= 5
    },
    {
      id: "master_learner_big_little",
      title: "Master Learner: Comparisons",
      icon: "🐘⚖️",
      check: (ids: number[]) => ids.filter(id => id >= 41 && id <= 45).length >= 5
    },
    {
      id: "master_learner_english",
      title: "Master Learner: English",
      icon: "🔤🍎",
      check: (ids: number[]) => ids.filter(id => id >= 51 && id <= 56).length >= 5
    },
    {
      id: "master_learner_hindi",
      title: "Master Learner: Hindi",
      icon: "🇮🇳🎼",
      check: (ids: number[]) => ids.filter(id => id >= 61 && id <= 66).length >= 5
    },
    {
      id: "master_learner_adventures",
      title: "Master Learner: Adventures",
      icon: "🚀☄️",
      check: (ids: number[]) => ids.filter(id => id >= 71 && id <= 77).length >= 5
    }
  ];

  const dedupedExisting = existingBadges.filter((b: any, idx: number, self: any[]) => b && b.id && self.findIndex(x => x && x.id === b.id) === idx);
  const updatedBadges = [...dedupedExisting];
  masterBadges.forEach(mb => {
    if (mb.check(completedLevels) && !updatedBadges.some(b => b && b.id === mb.id)) {
      updatedBadges.push({
        id: mb.id,
        title: mb.title,
        icon: mb.icon,
        unlockedAt: Date.now()
      });
    }
  });

  return updatedBadges;
}

export function useGameState() {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_PROFILE;
    try {
      const parsed = JSON.parse(saved);
      const completedLevels = Array.isArray(parsed.completedLevels)
        ? Array.from(new Set(parsed.completedLevels)).map(id => Number(id)).filter(id => !isNaN(id))
        : [];
      const rawBadges = parsed.badges && Array.isArray(parsed.badges)
        ? parsed.badges.filter((b: any, idx: number, self: any[]) => b && b.id && self.findIndex(x => x && x.id === b.id) === idx)
        : [];
      const updatedBadges = getUpdatedBadgesWithMastery(completedLevels, rawBadges);
      
      return { 
        ...INITIAL_PROFILE, 
        ...parsed, 
        completedLevels,
        unlockedLevels: Array.isArray(parsed.unlockedLevels)
          ? Array.from(new Set(parsed.unlockedLevels)).map(id => Number(id)).filter(id => !isNaN(id))
          : [1],
        badges: updatedBadges,
      };
    } catch {
      return INITIAL_PROFILE;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  const checkDailyReward = () => {
    const now = new Date();
    const today = now.toDateString();
    const lastClaimed = profile.lastClaimedDate;
    const lastLoginDay = new Date(profile.lastLogin).toDateString();
    
    if (lastClaimed !== today && lastLoginDay !== today) {
      // It's a new day and we haven't processed login yet
      const lastLoginDate = new Date(profile.lastLogin);
      const isConsecutive = (now.getTime() - lastLoginDate.getTime()) < 48 * 60 * 60 * 1000;
      
      setProfile(prev => ({
        ...prev,
        streak: isConsecutive ? (prev.streak || 0) + 1 : 1,
        lastLogin: Date.now()
      }));
      return true;
    }
    
    return lastClaimed !== today;
  };

  const addReward = (xp: number, stars: number) => {
    setProfile(prev => {
      const newTotalXp = prev.xp + xp;
      const newPlayerLevel = Math.floor(newTotalXp / 100) + 1;
      return {
        ...prev,
        xp: newTotalXp,
        stars: prev.stars + stars,
        playerLevel: newPlayerLevel
      };
    });
  };

  const unlockBadge = (badgeId: string, title: string, icon: string) => {
    setProfile(prev => {
      if (prev.badges.find(b => b.id === badgeId)) return prev;
      return {
        ...prev,
        badges: [...prev.badges, { id: badgeId, title, icon, unlockedAt: Date.now() }]
      };
    });
  };

  const completeLevel = (levelId: number, stars: number) => {
    setProfile(prev => {
      const nextLevel = levelId + 1;
      const isAlreadyCompleted = prev.completedLevels.includes(levelId);
      
      const currentLevelStars = (prev.levelStars || {})[levelId] || 0;
      const starsDiff = stars > currentLevelStars ? (stars - currentLevelStars) : 0;

      const updatedLevelStars = {
        ...(prev.levelStars || {}),
        [levelId]: Math.max(currentLevelStars, stars)
      };

      const updatedMasteryDates = {
        ...(prev.levelMasteryDates || {})
      };
      if (stars === 3) {
        updatedMasteryDates[levelId] = Date.now();
      }

      const levelData = LEVELS.find(l => l.id === levelId) || GEOMETRY_LEVELS.find(l => l.id === levelId) || TOY_SORTING_LEVELS.find(l => l.id === levelId) || BIG_LITTLE_LEVELS.find(l => l.id === levelId);
      const skillType = levelData?.type;

      const nextConsecutive = stars === 3 ? (prev.consecutivePerfectLevels || 0) + 1 : 0;

      const newProfile = {
        ...prev,
        stars: prev.stars + (isAlreadyCompleted ? starsDiff : stars),
        xp: prev.xp + (isAlreadyCompleted ? 5 : 50),
        completedLevels: Array.from(new Set(
          isAlreadyCompleted 
            ? prev.completedLevels 
            : [...prev.completedLevels, levelId]
        )).map(id => Number(id)).filter(id => !isNaN(id)),
        levelStars: updatedLevelStars,
        levelMasteryDates: updatedMasteryDates,
        unlockedLevels: Array.from(new Set(
          prev.unlockedLevels.includes(nextLevel) 
            ? prev.unlockedLevels 
            : [...prev.unlockedLevels, nextLevel]
        )).map(id => Number(id)).filter(id => !isNaN(id)),
        consecutivePerfectLevels: nextConsecutive,
        skills: {
          ...prev.skills,
          ...(skillType ? { [skillType]: (prev.skills[skillType] || 0) + stars } : {})
        }
      };

      // Auto-unlock badges based on progress
      const levelBadges: Record<number, { id: string, title: string, icon: string }> = {
        1: { id: 'count_1', title: 'Counting Champion', icon: '🔢' },
        2: { id: 'match_1', title: 'Matching Master', icon: '🧩' },
        3: { id: 'seq_1', title: 'Bridge Builder', icon: '🌉' },
        4: { id: 'comp_1', title: 'Comparison King', icon: '⚖️' },
        5: { id: 'order_1', title: 'Train Conductor', icon: '🚂' },
        6: { id: 'add_1', title: 'Space Cadet', icon: '🚀' },
        7: { id: 'dec_1', title: 'Deep Sea Diver', icon: '🌊' },
        8: { id: 'logic_1', title: 'Pattern Pro', icon: '🧠' },
        11: { id: 'geo_1', title: 'Shape Detective', icon: '🔴' },
        12: { id: 'geo_2', title: 'Master Builder', icon: '🏠' },
        13: { id: 'geo_3', title: 'Space Navigator', icon: '🚀' },
        14: { id: 'geo_4', title: 'Logic Pattern Brain', icon: '🧩' },
        15: { id: 'geo_5', title: 'Geometry Master', icon: '👑' },
        21: { id: 'toy_1', title: 'Nursery Organizer', icon: '🧸' },
        22: { id: 'toy_2', title: 'Picnic Chef Sorter', icon: '🍎' },
        23: { id: 'toy_3', title: 'Forest Habitat Guide', icon: '🦊' },
        24: { id: 'toy_4', title: 'Rainbow Color Matcher', icon: '🎈' },
        25: { id: 'toy_5', title: 'Master Toy Sorter Badge', icon: '🏆' },
        41: { id: 'bl_1', title: 'Safari Ranger', icon: '🐘' },
        42: { id: 'bl_2', title: 'Café Barista', icon: '🥤' },
        43: { id: 'bl_3', title: 'Junior Architect', icon: '🏗️' },
        44: { id: 'bl_4', title: 'Carnival Ringmaster', icon: '🎈' },
        45: { id: 'bl_5', title: 'Big & Little Explorer Badge', icon: '🏆' },
      };

      if (!isAlreadyCompleted && levelBadges[levelId]) {
        if (!newProfile.badges.find(b => b.id === levelBadges[levelId].id)) {
          newProfile.badges = [...newProfile.badges, { ...levelBadges[levelId], unlockedAt: Date.now() }];
        }
      }

      // Check for Super Learner badge (5 perfect levels completed in a row under belt)
      if (nextConsecutive >= 5) {
        if (!newProfile.badges.find(b => b.id === 'super_learner')) {
          newProfile.badges = [
            ...newProfile.badges,
            {
              id: 'super_learner',
              title: 'Super Learner',
              icon: '👑⚡',
              unlockedAt: Date.now()
            }
          ];
        }
      }

      // Apply Master Learner category badges (complete 5 levels in any category)
      newProfile.badges = getUpdatedBadgesWithMastery(newProfile.completedLevels, newProfile.badges);
      newProfile.badges = newProfile.badges.filter((b: any, idx: number, self: any[]) => b && b.id && self.findIndex(x => x && x.id === b.id) === idx);

      if (newProfile.badges.length > prev.badges.length) {
        const diff = newProfile.badges.length - prev.badges.length;
        const newlyUnlocked = newProfile.badges.slice(-diff);
        setTimeout(() => {
          newlyUnlocked.forEach(badge => {
            window.dispatchEvent(new CustomEvent('badge-unlocked', { detail: badge }));
          });
        }, 55);
      }

      return newProfile;
    });
  };

  const resetProgress = () => {
    setProfile(INITIAL_PROFILE);
  };

  const setDifficulty = (difficulty: UserProfile['difficulty']) => {
    setProfile(prev => ({ ...prev, difficulty }));
  };

  const claimDailyReward = (reward: number, type: 'XP' | 'STARS') => {
    setProfile(prev => ({
      ...prev,
      xp: type === 'XP' ? prev.xp + reward : prev.xp,
      stars: type === 'STARS' ? prev.stars + reward : prev.stars,
      playerLevel: type === 'XP' ? Math.floor((prev.xp + reward) / 100) + 1 : prev.playerLevel,
      lastClaimedDate: new Date().toDateString()
    }));
  };

  const markTutorialAsShown = (tutorialId: string) => {
    setProfile(prev => {
      if (prev.shownTutorials.includes(tutorialId)) return prev;
      return {
        ...prev,
        shownTutorials: [...prev.shownTutorials, tutorialId]
      };
    });
  };

  const updateCustomization = (customization: Partial<UserProfile['customization']>) => {
    setProfile(prev => ({
      ...prev,
      customization: { ...prev.customization, ...customization }
    }));
  };

  const updateProfileFields = (fields: Partial<UserProfile>) => {
    setProfile(prev => ({
      ...prev,
      ...fields
    }));
  };

  return { profile, addReward, completeLevel, resetProgress, unlockBadge, setDifficulty, checkDailyReward, claimDailyReward, markTutorialAsShown, updateCustomization, updateProfileFields };
}
