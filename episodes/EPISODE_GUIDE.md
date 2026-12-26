# How every episode is written

One concept per video, explained CLEARLY. Length follows the concept: 40-80 s after the 1.15x voice speed-up
(about 100-200 spoken words, 8-16 lines). Clarity beats shortness: if a step is needed to understand, keep it;
if a line is filler, cut it. Never squeeze two concepts or a list of uses into one video: pick the ONE example that makes it click.

## The 5 beats
1. **Hook** (first 3 s, line 0): a DIFFERENT kind of opening every day, chosen for the topic, so the feed never feels repetitive.
   Rotate through these styles and never use the same style two days in a row ("Kya ho agar…" at most once a week):
   - **Shocking fact:** "ChatGPT ne aaj tak ek bhi word 'padha' nahi hai."
   - **Myth bust:** "Sab sochte hain AI sochta hai. Galat."
   - **You did this today:** "Aaj subah tumne phone unlock kiya… face se. Kaise?"
   - **Challenge the viewer:** "3 second mein batao: yeh photo asli hai ya AI?"
   - **Mini story / scenario:** "Rahul ne AI se essay likhwaya… aur teacher ne pakad liya."
   - **Wrong answer:** "AI se pucho 'strawberry mein kitne r?'… aur dekho kya hota hai."
   - **Big number:** "GPT ko padhane mein itna text laga, jitna tum 1000 saal mein na padh pao."
   - **POV / comparison:** "Ek bachcha aur ek AI, dono ko billi pehchanna sikhao…"
   - **What-if:** "Kya ho agar…" (sparingly).
   Never open with "Aaj hum seekhenge…". The opening scene must be about THIS topic (no generic robot wave).
1b. **Welcome (automatic):** the pipeline inserts "Welcome to Day N of the 100 Days AI Challenge!" (3 rotating Hinglish versions)
   right after the hook. If the hook needs 2 lines (question + answer), set `"welcomeAfter": 1`. Don't write it yourself.
2. **The twist / real problem** (line 1-2): "Wait… yeh toh already ho raha hai" or the problem this concept solves.
3. **The idea, step by step** (3-8 lines, as many as clarity needs): one analogy from daily Indian life (cricket, reels, chai, exams, traffic, UPI, Swiggy).
   No jargon without explaining it in the same line.
4. **How it solves the problem in the real world** (1-2 lines): one concrete, true use. Check facts; no hype, no health claims.
5. **Takeaway + tomorrow** (last 1-2 lines): a one-line rule to remember, then "Kal: <next topic>. Follow karo!".

## Writing rules
- Hinglish like talking to a friend. `text` = Roman (captions), `tts` = Devanagari for Hindi words + English words in English.
- Captions: 1-3 words per chunk, exactly one `*yellow` word, each chunk starts with a word that is spoken.
- A new scene every line (the engine adds jump cuts inside long shots). Vary scene types; don't repeat the same scene twice in a row.
- Opening frame must look good as a thumbnail: big word, phone, diagram, never an empty background.

## Visual style (from Day 2): stickman world
Scenes: `stick` (stickmen + ChatGPT-style chatbot character, pose timelines on words, enter left/right, typing bubbles,
signs, props: cycle, emails, gpu_hot), `breakdown` (dark exploded view: presets server, gpu, model; `focus` glows the part
being talked about), `graph` (number counts up/down with labelled milestones; `start`, `to`, `unit`, `shape: drop`).
Welcome, end card, follow and thumbnail are stickman versions automatically.
RULE: every line's picture shows exactly what that line says. Add a new prop when a topic needs one.

## On-topic visuals (from Day 2 premium)
Show the ACTUAL thing being talked about, not a metaphor. Available scenes:
- `board` whiteboard code typing (old rule-based code, `strikeLine`), `emailx` email anatomy + spam verdict, `filter` emails → SPAM/INBOX,
  `loop` Guess → Check → Adjust with error bar, `stack` data size as stacked drives, `hierarchy` pixels → edges → shapes → face,
  `phones` real phone screens (face unlock, photos, voice), `netdiagram` live neural net (labels, cat → pixels, weights blue/red,
  formula, output bars, training accuracy), `neurons` firing brain neurons with a counter.
- `tree` / `steps` / `space` / `route` ONLY when the line literally is about choices / growth / space / a route on a map.
- Never use 3D film styles; never mix in other plugin looks. Facts with sources in `sources`.
- Every episode: unique first two words vs the last 6 episodes (pipeline checks), 40-80 s, one concept, endcard teases tomorrow.

## Voice text (tts) must be all Hindi script
ElevenLabs mispronounces English letters and digits inside Hindi sentences ("minus" → "meenus", "2" → "thu").
- Write every word of `tts` in Devanagari, English terms too: ट्रेनिंग, मॉडल, माइनस, चैटजीपीटी.
- Numbers as Hindi words; join multi-word numbers with hyphens so the word count matches `text`: 175 → एक-सौ-पचहत्तर, 1,300 → तेरह-सौ.
- `text` and `tts` must have the same number of words (caption timing depends on it).
- `pipeline/hindi_tts.py` converts any leftover English-letter words automatically and prints any it doesn't know.

## 3D episodes (from Day 9)
If `episodes3d/day-NNN/` exists (script.py + shots.js + cues.py for `engine3d/`), the daily run makes the 3D video
instead of the 2D one, with the same ElevenLabs voice. The voice text comes from that folder's script.py.
If the 3D build fails, the run falls back to the 2D video so the day still posts. A run takes about an hour.
Check a new 3D episode without spending credits: Actions → Daily AI short → Run workflow → day = N, test = on.
