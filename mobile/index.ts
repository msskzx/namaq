import '@expo/metro-runtime';
import { I18nManager } from 'react-native';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';
import Root from './src/Root';

// see R0090
I18nManager.allowRTL(false);
renderRootComponent(Root);
