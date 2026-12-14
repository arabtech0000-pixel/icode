# iCode

## Put it on GitHub and build the Android app
1. Create a new GitHub repository and upload everything in this folder (keep the `.github` folder).
   Phone tip: if the upload drops hidden folders, use Add file > Create new file, type the name `.github/workflows/build-android.yml` and paste the file contents.
2. Repository Settings > Secrets and variables > Actions > New repository secret:
   - `GEMINI_API_KEY` (required): your Gemini key. The workflow puts it into the app while building.
   - `GOOGLE_SERVICES_JSON` (only for Google sign-in): paste the whole text of google-services.json.
   - Optional variable `GEMINI_MODEL` (Variables tab), for example gemini-2.5-flash.
3. Actions > Build Android app > Run workflow. When it finishes, open the run and download the artifact `iCode-android-apk`. Unzip it and install `app-debug.apk` (allow installs from this source).

## Firebase (project elearning-e9601)
- Authentication > Sign-in method: switch on Google and Email/Password.
- Realtime Database > Rules: paste `database.rules.json` and publish.
- Google sign-in in the Android app: Project settings > Add app > Android, package name `com.icode.app`, and add this SHA-1 fingerprint (it is also shown in each workflow run summary):
  SHA1: A3:10:4E:7E:4D:69:DC:88:79:3B:7D:DE:2C:33:0A:83:19:5D:B4:0F
  Then download google-services.json and save its full text as the `GOOGLE_SERVICES_JSON` secret.
- Authorized domains (Authentication > Settings) only matter for the web version: `elearning-e9601.web.app` is already there.

## Security notes
- The Gemini key is built into the app, so anyone who gets the APK can extract it. Keep the APK private or send AI calls through your own server before sharing it widely.
- `android-signing/debug.keystore` is a debug key with the standard password. It only keeps the fingerprint steady between builds. Do not publish to Play Store with it.
