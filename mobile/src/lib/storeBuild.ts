import { channel } from 'expo-updates';

const STORE_CHANNEL = 'production';

export const STORE_BUILD = channel === STORE_CHANNEL;
