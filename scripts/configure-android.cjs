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

// Capacitor's generated activity is the earliest reliable place to hide the
// Android status/navigation bars. CSS cannot remove the clock, network,
// battery, or gesture bar, and a one-shot JavaScript call loses immersive mode
// whenever Android temporarily reveals system UI. Reapply the flags at launch
// and whenever the activity regains focus.
const androidRoot = path.resolve(__dirname, '..', 'android', 'app', 'src', 'main', 'java');
function findMainActivity(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name), stat = fs.statSync(full);
    if (stat.isDirectory()) { const found = findMainActivity(full); if (found) return found; }
    else if (name === 'MainActivity.java') return full;
  }
  return null;
}
const activityJava = findMainActivity(androidRoot);
if (!activityJava) throw new Error(`Capacitor MainActivity.java was not found below: ${androidRoot}`);
let java = fs.readFileSync(activityJava, 'utf8');
if (!java.includes('GTA_NEON_IMMERSIVE')) {
  if (!java.includes('import android.os.Bundle;')) java = java.replace(/(package [^;]+;\s*)/, '$1\nimport android.os.Bundle;\nimport android.view.View;\n');
  const classOpen = java.indexOf('{', java.indexOf('class MainActivity'));
  if (classOpen < 0) throw new Error('MainActivity class body was not found');
  const methods = `\n  // GTA_NEON_IMMERSIVE: keep gameplay genuinely edge-to-edge.\n  private void applyImmersive() {\n    getWindow().getDecorView().setSystemUiVisibility(\n      View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY\n      | View.SYSTEM_UI_FLAG_FULLSCREEN\n      | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION\n      | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN\n      | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION\n      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);\n  }\n\n  @Override\n  public void onCreate(Bundle savedInstanceState) {\n    super.onCreate(savedInstanceState);\n    applyImmersive();\n  }\n\n  @Override\n  public void onWindowFocusChanged(boolean hasFocus) {\n    super.onWindowFocusChanged(hasFocus);\n    if (hasFocus) applyImmersive();\n  }\n`;
  java = java.slice(0, classOpen + 1) + methods + java.slice(classOpen + 1);
  fs.writeFileSync(activityJava, java);
}
if (!java.includes('GTA_NEON_IMMERSIVE')) throw new Error('Immersive fullscreen patch was not written');
console.log(`Configured native immersive fullscreen: ${activityJava}`);
