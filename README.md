# 100 Days, 100 AI Concepts: automatic daily shorts

Every day at **9:00 AM IST**, GitHub Actions:
1. takes the next episode (`episodes/day-XXX.json`),
2. makes the Hinglish voice with **ElevenLabs** (with exact word timings),
3. renders a 1080×1920 AI X-Ray short (robot host, x-ray diagrams, word-synced captions, music + sound effects),
4. uploads it to **Google Drive → "AI Series - Ready to post"**,
5. a **Zapier** Zap sees the new file and posts it to **YouTube** (and Instagram, if you add a second Zap),
6. marks the day done in `state/progress.json`.

If anything fails (no episode file, ElevenLabs error, wrong audio length, render error), nothing is posted and GitHub emails you.

## One-time setup

### 1. ElevenLabs (voice)
Repo → **Settings → Secrets and variables → Actions → New repository secret**:
| Secret | Value |
|---|---|
| `ELEVENLABS_API_KEY` | your key (ElevenLabs → Developers → API keys; restrict to *Text to Speech*) |
| `ELEVENLABS_VOICE_ID` | the Viraj voice ID (ElevenLabs → Voices → My voices → ⋯ → *Copy voice ID*). Add the voice to *My voices* first |

You need a paid plan (Starter or above) for enough credits and the commercial licence.

### 2. Google Drive (where finished videos go)
1. <https://console.cloud.google.com> → create a project → **APIs & Services → Library → Google Drive API → Enable**.
2. **OAuth consent screen**: External, add your email as a test user, then **Publish app → In production** (otherwise the token expires after 7 days).
3. **Credentials → Create credentials → OAuth client ID → Web application**, authorised redirect URI: `https://developers.google.com/oauthplayground`. Copy the client ID and secret.
4. <https://developers.google.com/oauthplayground> → ⚙️ → *Use your own OAuth credentials* (paste them) → in the scope box type `https://www.googleapis.com/auth/drive.file` → **Authorize APIs** → sign in → **Exchange authorization code for tokens** → copy the **refresh token**.
5. Add secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.

The app can only see files and folders it creates. It makes the folder **"AI Series - Ready to post"** on its first upload.

### 3. First test
Repo → **Actions → Daily AI short → Run workflow** with *Upload* **off**. Download the `renders-…` artifact and watch `day-001.mp4`.
Then run it once with *Upload* **on**: the Drive folder appears with the video in it.

### 4. Zapier (posting)
New Zap: **Google Drive · New File in Folder** (folder: *AI Series - Ready to post*) → **YouTube · Upload Video**
- Video: the file · Title: file *Name* (without `.mp4`) · Description: file *Description* · Privacy: Public
- Turn it on. For Instagram Reels, make a second Zap with the same trigger.
Zapier's free plan (100 tasks/month) covers one video a day on YouTube + Instagram.

## Making episodes
Each `episodes/day-XXX.json` has, per line: `text` (Roman Hinglish, used for captions/timing), `tts` (Devanagari + English, what ElevenLabs reads), `caps` (`|` splits caption chunks, `*` marks the one yellow word) and `scenes`.
Scene types (see `engine/src/scenes.js`): `robot` · `xray` · `network` · `tokens` · `stamp` · `calendar` · `tiles` · `stopwatch` · `redx` · `panels` · `compare` · `bigword` · `prompt` · `flow` · `steps` · `phone` · `follow` · `endcard`.
A scene starts at its line (or at `"from": "<word>"`) and its events land on spoken words (`"at": "<word>"`).

Local test (needs Node 22, ffmpeg, Chrome, Python): `python pipeline/run_day.py --day 1 --estimate --no-upload`

## Useful controls
- Skip / redo a day: edit `next_day` in `state/progress.json`.
- Change post time: edit the `cron` line in `.github/workflows/daily.yml` (UTC).
- Pause: Actions → Daily AI short → ⋯ → Disable workflow.
