const fs = require('fs');
const path = require('path');
const apk = path.resolve(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
if (!fs.existsSync(apk)) throw new Error(`APK not found: ${apk}`);
const stat = fs.statSync(apk);
if (stat.size < 100000) throw new Error(`APK is unexpectedly small: ${stat.size} bytes`);
console.log(`APK present: ${apk}`);
console.log(`APK size: ${stat.size} bytes`);
