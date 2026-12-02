// The generated Capacitor Android project is reproducible from the web source.
import {readFileSync,writeFileSync} from 'node:fs';
const path='android/app/src/main/AndroidManifest.xml';
let manifest=readFileSync(path,'utf8');
if(!manifest.includes('android.permission.CAMERA')){
  manifest=manifest.replace('<application','<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <application');
  writeFileSync(path,manifest);
}
