import { channel } from 'expo-updates';

const STORE_CHANNELS = ['production', 'public'];

export const STORE_BUILD = STORE_CHANNELS.includes(channel ?? '');
