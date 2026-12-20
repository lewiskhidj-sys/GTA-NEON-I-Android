const fs = require('fs');
const path = require('path');
const apk = path.resolve(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
const manifest = path.resolve(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(apk)) throw new Error(`APK not found: ${apk}`);
if (!fs.existsSync(manifest)) throw new Error(`Android manifest not found: ${manifest}`);
const stat = fs.statSync(apk);
if (stat.size < 100000) throw new Error(`APK is unexpectedly small: ${stat.size} bytes`);
if (!/android:screenOrientation="sensorLandscape"/.test(fs.readFileSync(manifest, 'utf8'))) {
  throw new Error('AndroidManifest.xml does not set sensorLandscape');
}
console.log(`APK present: ${apk}`);
console.log(`APK size: ${stat.size} bytes`);
console.log('Native orientation: sensorLandscape');
