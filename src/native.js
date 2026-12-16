// Bundled by esbuild into www/native.js. Exposes the native plugins to the app.
import { App } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Purchases } from '@revenuecat/purchases-capacitor';
import { SocialLogin } from '@capgo/capacitor-social-login';
window.DripNative = { App, StatusBar, LocalNotifications, Purchases, SocialLogin };
