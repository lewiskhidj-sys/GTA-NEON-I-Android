const fs = require('fs');
const path = require('path');

const manifestPath = path.resolve(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) throw new Error(`Android manifest not found: ${manifestPath}`);
let xml = fs.readFileSync(manifestPath, 'utf8');
const activity = /<activity\b([^>]*android:name="[^"]*MainActivity"[^>]*)>/m;
const match = xml.match(activity);
if (!match) throw new Error('Capacitor MainActivity was not found in AndroidManifest.xml');
let attrs = match[1];
attrs = attrs.replace(/\s+android:screenOrientation="[^"]*"/g, '');
attrs = attrs.replace(/\s+android:resizeableActivity="[^"]*"/g, '');
attrs += ' android:screenOrientation="sensorLandscape" android:resizeableActivity="true"';
xml = xml.replace(activity, `<activity${attrs}>`);
fs.writeFileSync(manifestPath, xml);
if (!/android:screenOrientation="sensorLandscape"/.test(xml)) throw new Error('sensorLandscape was not written');
console.log(`Configured native Android orientation: ${manifestPath}`);
