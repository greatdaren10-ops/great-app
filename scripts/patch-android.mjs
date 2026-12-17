// Applies Drip's settings to the generated Android project.
import fs from 'node:fs';
import path from 'node:path';
const vc = parseInt(process.env.VERSION_CODE || '1', 10);
const g = 'android/app/build.gradle';
let gradle = fs.readFileSync(g, 'utf8');
gradle = gradle.replace(/versionCode \d+/, `versionCode ${vc}`).replace(/versionName "[^"]*"/, `versionName "1.0.${vc}"`);
fs.writeFileSync(g, gradle);
const sx = 'android/app/src/main/res/values/strings.xml';
let strings = fs.readFileSync(sx, 'utf8');
strings = strings.replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">Drip</string>').replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">Drip</string>');
fs.writeFileSync(sx, strings);
const mf = 'android/app/src/main/AndroidManifest.xml';
let man = fs.readFileSync(mf, 'utf8');
if (!man.includes('android.permission.CAMERA')) man = man.replace('<application', '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <application');
if (!man.includes('POST_NOTIFICATIONS')) man = man.replace('<application', '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application');
if (!man.includes('screenOrientation')) man = man.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="portrait"');
const drop=['com.google.android.gms.permission.AD_ID','android.permission.ACCESS_ADSERVICES_AD_ID','android.permission.ACCESS_ADSERVICES_TOPICS','android.permission.ACCESS_ADSERVICES_ATTRIBUTION','android.permission.ACCESS_ADSERVICES_CUSTOM_AUDIENCE','android.permission.USE_BIOMETRIC','android.permission.USE_FINGERPRINT','android.permission.SCHEDULE_EXACT_ALARM','android.permission.USE_EXACT_ALARM','com.amazon.inapp.purchasing.Permission.NOTIFY'];
if (!man.includes('xmlns:tools')) man = man.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
for (const d of drop) if (!man.includes('"'+d+'" tools:node')) man = man.replace('<application', `<uses-permission android:name="${d}" tools:node="remove" />\n    <application`);
fs.writeFileSync(mf, man);
// icons, adaptive icon background and splash
const resDst = 'android/app/src/main/res';
const copyTree = (src, dst) => { for (const f of fs.readdirSync(src)) { const s = path.join(src, f), d = path.join(dst, f); if (fs.statSync(s).isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyTree(s, d); } else fs.copyFileSync(s, d); } };
copyTree('assets/res', resDst);
for (const dir of fs.readdirSync(resDst)) {
  const sp = path.join(resDst, dir, 'splash.png');
  if (fs.existsSync(sp)) fs.copyFileSync(dir.includes('land') ? 'assets/splash-land.png' : 'assets/splash-port.png', sp);
}

// home screen widget + native plugin
const javaDir = 'android/app/src/main/java/com/ohiole/drip';
fs.mkdirSync(javaDir, { recursive: true });
for (const f of fs.readdirSync('native/java')) fs.copyFileSync(path.join('native/java', f), path.join(javaDir, f));
copyTree('native/res', resDst);
let sx2 = fs.readFileSync(sx, 'utf8');
if (!sx2.includes('widget_desc')) sx2 = sx2.replace('</resources>', '    <string name="widget_desc">See your water for today and add a glass without opening Drip.</string>\n</resources>');
fs.writeFileSync(sx, sx2);
let man2 = fs.readFileSync(mf, 'utf8');
if (!man2.includes('DripWidgetProvider')) man2 = man2.replace('</application>', `    <receiver android:name=".DripWidgetProvider" android:exported="false" android:label="Drip">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
                <action android:name="com.ohiole.drip.WIDGET_ADD" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/drip_widget_info" />
        </receiver>
    </application>`);
fs.writeFileSync(mf, man2);
console.log('android patched, versionCode', vc);
