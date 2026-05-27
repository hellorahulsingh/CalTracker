import * as Haptics from 'expo-haptics';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import type { RewardSettings } from '@/types/app-settings';

export type RewardType = 'log' | 'goal_hit' | 'streak';

let player: AudioPlayer | null = null;
let playerReady = false;

function ensurePlayer() {
  if (playerReady) return;
  try {
    player = createAudioPlayer(require('@/assets/sounds/complete.wav'));
    playerReady = true;
  } catch {
    playerReady = true;
  }
}

export function triggerRewardFeedback(type: RewardType, settings: RewardSettings) {
  if (settings.hapticsEnabled) {
    switch (type) {
      case 'log':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'goal_hit':
      case 'streak':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
    }
  }

  if (settings.soundEnabled) {
    try {
      ensurePlayer();
      player?.seekTo(0);
      player?.play();
    } catch {
      // optional sound
    }
  }
}
