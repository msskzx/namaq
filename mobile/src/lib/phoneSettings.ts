import { Linking } from 'react-native';
import { reportError } from '@shared/errors';

export const openPhoneSettings = () => { Linking.openSettings().catch(error => reportError('phone settings: open', error)); };
