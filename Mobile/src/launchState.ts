/**
 * Module-level flag: lives as long as the JS runtime, i.e. one app launch.
 * Guarantees the opening animation never replays during the same launch.
 */
let openingPlayed = false;

export const hasOpeningPlayed = () => openingPlayed;
export const markOpeningPlayed = () => {
  openingPlayed = true;
};
