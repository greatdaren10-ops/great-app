// Bundled by esbuild into www/native.js. Exposes the native plugins to the app.
import { registerPlugin } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Purchases } from '@revenuecat/purchases-capacitor';
import { SocialLogin } from '@capgo/capacitor-social-login';
const DripWidget = registerPlugin('DripWidget');
window.DripNative = { App, StatusBar, LocalNotifications, Purchases, SocialLogin, DripWidget };
