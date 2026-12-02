# PocketPantry

**Lea Zgheib · 202301767 · GIN528 Mobile Programming**

| Personal rule | Calculation | App behavior |
| --- | --- | --- |
| Soon threshold | Last digit 7 maps to 4 days | Yesterday and earlier = Expired. Today through day 4 = Soon. Day 5 onward = OK. |
| Sort | Second-to-last digit 6 is even | Earliest expiry first, then food name A–Z for ties. |
| Extra field | 2+0+2+3+0+1+7+6+7 = 28. Remainder when divided by 3 = 1. | Each item has one required location from Fridge, Freezer and Pantry. |

Compare these calculations with the rules shown after signing in to the exam portal.

## Run on Windows

Use Node 22, npm, Android Studio with Android SDK 35, JDK 21, and an Android phone with USB debugging enabled or a running emulator. From this folder, run:

```sh
npm install
npm test
npm run build
npx cap add android
node scripts/android.mjs
npx cap open android
```

In Android Studio select the device, then press Run. Run `cap add android` only once. After changing the web source, run `npm run build` and `npx cap sync android` before running again. For a desktop preview run `npm run dev` and open the localhost address.

## Framework and design

Capacitor packages the JavaScript, HTML and CSS app in an Android WebView. This lets the phone and browser use the same screens and tested date rules. Vite bundles the barcode decoder for offline camera decoding. A scan fills the barcode and triggers the same online lookup as typing it. Camera permission is requested when scanning. The list, editing, deletion and saving work offline. Data stays in local storage on the device until app data is cleared.

## How it works

| File | What to understand for Part 2 |
| --- | --- |
| www/rules.js | Calculates days left from calendar dates, chooses the status label, and sorts a copy of the list. |
| www/app.js | Renders list, form and detail views. A hash such as #edit/ID selects the screen. The same form supports adding and editing. Item IDs stay stable when names change. |
| www/lookup.js | Requests product_name from Open Food Facts. A missing product and a network error produce different messages. |
| www/camera.js | Reads a barcode from camera frames using ZXing and stops the camera when a code is found. |
| www/style.css | Defines colors, spacing, readable labels, and phone layout. |
| tests/ | Run npm test. Covers status boundaries, relative days, year rollover, sorting ties and API responses. |

For example, to add a new field in class, add its control in form(), validate it before save(), include it in the entry object, and display it in details(). Treat a missing value on an older saved item as an empty field.

## Screens and recording

The GitHub Actions capture job runs the real interface at 390 × 844, uses the exam barcode with the live API, saves a portrait MP4, and captures the list, add, detail, edit and delete screens. Download the **PocketPantry-Screens-and-Walkthrough** artifact after a successful run and copy the PNGs to docs/ before submitting. The app starts empty on a fresh install. The capture adds its own food on an earlier test date, then advances the clock to demonstrate expiry. A second browser launch with the same profile checks persistence.

![Pantry list](docs/pantry.png)
![Add item](docs/add.png)
![Item details](docs/details.png)
![Edit item](docs/edit.png)
![Delete confirmation](docs/delete.png)

If recording on Android, add one item expiring today, another within four days and one more than five days away. Advance the emulator date by one day and reopen. Show the three statuses, an invalid form, lookup of 3017624010701, an unknown barcode, edit, both delete choices, and persistence after reopening. Restore the date afterwards.

## APK and submission

The included GitHub Actions workflow builds a debug APK on push. Download **PocketPantry-Android** in Actions and extract app-debug.apk. Or build locally after setup:

```powershell
cd android
.\gradlew.bat assembleDebug
```

The APK is at android/app/build/outputs/apk/debug/app-debug.apk. Verify it on your phone, including lookup over Wi-Fi or mobile data and scanning a physical barcode. Share the APK and a checked recording as instructed in the exam brief. Keep making genuine progress commits across the assigned period and stop pushing before the deadline.

## One improvement

Add an optional reminder for food entering the four-day Soon window so the user can plan a meal before opening the app.
