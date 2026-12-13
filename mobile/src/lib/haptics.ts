import { Platform } from 'react-native';
import { impactAsync, ImpactFeedbackStyle, notificationAsync, NotificationFeedbackType } from 'expo-haptics';
import { haptics } from './settings';
import { reportError } from '@shared/errors';

export function buzz() {
  if (Platform.OS !== 'web' && haptics.get()) impactAsync(ImpactFeedbackStyle.Light).catch(error => reportError('haptics', error));
}

export function feelAnswer(right: boolean) {
  if (Platform.OS !== 'web' && haptics.get()) {
    notificationAsync(right ? NotificationFeedbackType.Success : NotificationFeedbackType.Error).catch(error => reportError('haptics', error));
  }
}
