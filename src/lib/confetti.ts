import confetti, { Options } from 'canvas-confetti';

/**
 * Triggers a standard multi-point explosion (side cannons) typical for big completions
 */
export function triggerSideCannons(particleCount = 100, colors?: string[]) {
  const options: Options = {
    particleCount: Math.floor(particleCount / 2),
    spread: 60,
    origin: { y: 0.7 },
    ...(colors ? { colors } : {}),
  };

  // Left side
  confetti({
    ...options,
    angle: 60,
    origin: { x: 0, y: 0.75 },
    colors,
  });

  // Right side
  confetti({
    ...options,
    angle: 120,
    origin: { x: 1, y: 0.75 },
    colors,
  });
}

/**
 * Triggers a staggered fireworks celebration that runs for a set duration
 */
export function triggerStaggeredFireworks(duration = 2000, colors?: string[]) {
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 110, ...(colors ? { colors } : {}) };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      clearInterval(interval);
      return;
    }

    const particleCount = 50 * (timeLeft / duration);
    
    // Trigger at random positions
    confetti({
      ...defaults,
      particleCount: Math.floor(particleCount),
      origin: { x: randomInRange(0.1, 0.3), y: randomInRange(0.4, 0.6) },
    });
    confetti({
      ...defaults,
      particleCount: Math.floor(particleCount),
      origin: { x: randomInRange(0.7, 0.9), y: randomInRange(0.4, 0.6) },
    });
  }, 250);
}

/**
 * Triggers a single explosive burst from the center screen
 */
export function triggerBurst(particleCount = 120, colors?: string[]) {
  confetti({
    particleCount,
    spread: 80,
    origin: { y: 0.6 },
    colors,
  });
}

/**
 * Triggers a general celebrate function depending on stars or custom setting
 * @param stars The number of stars received (1, 2, or 3)
 * @param colors Optional array of color hex codes
 */
export function celebrateLevelComplete(stars: number, colors?: string[]) {
  const themeColors = colors || [
    '#6366f1', // Indigo
    '#a855f7', // Purple
    '#ec4899', // Pink
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#fbbf24', // Amber
  ];

  if (stars === 3) {
    // 3 Stars: Massive fireworks celebration with side cannons
    triggerSideCannons(130, themeColors);
    setTimeout(() => {
      triggerStaggeredFireworks(2200, themeColors);
    }, 300);
  } else if (stars === 2) {
    // 2 Stars: Beautiful side cannons
    triggerSideCannons(100, themeColors);
  } else {
    // 1 Star: Centered burst
    triggerBurst(80, themeColors);
  }
}
