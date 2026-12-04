---
name: explainer-reel
description: Make a short (under 90 s) 3D tech-explainer reel end to end - one running example, a continuous camera-driven 3D world in Remotion, a natural voiceover and captions timed to each clause. Hindi/Hinglish by default, English on request. Voice engine is flexible - it uses whatever is installed locally, and if nothing is, it offers options with Sarvam recommended first. Use when the user says "make a reel on <topic>", "explainer reel", "/explainer-reel <topic>", "reel for <concept>", or pastes a teaching brief and asks for a reel. An optional reference video changes only the look.
---

# Explainer reel (3D, under 90 s)

One concept, one running example, one voice, one continuous 3D world. The user wants the
finished reel, so run all the way through with no review stops unless the topic is unclear.

## Standing rules
- **Length:** final under 90 s. Aim for about 73 s of speech (about 78 s of film).
- **Language:** Hindi (Hinglish captions in Latin script) by default; English when asked. In English
  mode tag every line `"lang":"en"` so the transcription check listens in English and captions are
  plain English.
- **One voice only.** No second speaker, no dialogue, no character voices, even if the reference
  video has several. Paraphrase what others said in the narrator's words.
- **English tech words stay in Latin script**, names go in the script of the spoken language, numbers
  are written as words in `text` so the read is predictable.
- **No dots inside voiced words** (`game.c`): the clause splitter cuts at `.`. Show file names on
  screen only; say "file" in the voiceover.
- **Verify every fact online before voicing.** Don't claim a company uses something unless a source says so.
- For news or data topics, show a small grey source line above the headline of each stat scene.
- **Text safe zone:** keep text inside y 330-1420 of the 1080x1920 frame and out of the right 120 px.
- **Don't commit** anything unless the user says so.

## Step 0 - pick the voice engine (do this first, once)
Detect what exists locally before asking anything. Check, in this order:

| Engine | How to detect | Notes |
|---|---|---|
| **Sarvam Bulbul** (recommended) | `SARVAM_API_KEY` env var, a key file such as `~/.config/sarvam/api_key`, or Sarvam tools in the session's MCP list | Built for Indian languages. Natural Hindi and Hinglish, code-mixed English terms read cleanly, many speakers, cheap. Best choice for Hindi. |
| ElevenLabs | `ELEVENLABS_API_KEY` | Excellent English, good multilingual, pricier. |
| OpenAI TTS | `OPENAI_API_KEY` | Good English, acceptable Hindi, simple API. |
| Google Cloud / Azure TTS | `GOOGLE_APPLICATION_CREDENTIALS` / `AZURE_SPEECH_KEY` | Solid Hindi neural voices (`hi-IN`). |
| Local, free | `piper` on PATH, or macOS `say -v Lekha` (Hindi) | Offline and free, noticeably more robotic. Fine for a draft. |

Rules for choosing:
1. If one or more engines are found, use the best one for the language (Sarvam first for Hindi or any
   Indian language), say which one you picked in one line, and carry on.
2. If **none** is found, stop and give the user the options above as a short list, **with Sarvam
   named first as the priority suggestion** (and why: best Hindi, cheapest, API key from
   dashboard.sarvam.ai), plus the free local fallback. Ask which they want and where their key
   lives. Never ask for the key in chat; read it from an env var or a file the user names.
3. Never hardcode a key in the repo. Cache every generated take on disk by hash of
   (engine, voice, text) so re-running the voice step costs nothing for unchanged lines.
4. Paid APIs have limited credits. Finalise the script before voicing, check the total character
   count first (about 1,000 per reel), and re-roll a line only when it is clearly wrong, never for
   small transcription differences.

### Sarvam notes (when used)
- Use the newest Bulbul model the account offers. List the available speakers through the Sarvam API
  or MCP tools, pick one calm, casual male or female narrator, and **lock that one speaker for every
  reel** so the channel sounds consistent. Don't audition many voices; it burns credits.
- One request per line, whole line in a single take.
- Use pace of about 1.0 and the default sample rate (24 kHz is fine); loudness is fixed in the final encode.

## Voice check (any engine)
After voicing, transcribe each line with Whisper (word timestamps) and compare with `text`.
- Word timestamps give the clause `segs` that time the captions.
- Fix a real mishearing at the source (Latin word to native script, or vice versa), re-run; only the
  changed line is regenerated.
- Measure pitch per line. Keep every line inside the voice's normal band (for a male narrator
  roughly 85-200 Hz); a line far outside it is a broken take, re-roll that line only.

## Reference video (optional)
If the user gives a reference video it changes **only the look**; story, voice, pace, camera rig and
caption timing stay as below. Grab a contact sheet
(`ffmpeg -i ref.mp4 -vf "fps=1/6,scale=180:320,tile=6x5" sheet.png`) plus 2-3 full frames, then copy:
palette (ground, sky, accents), material feel (matte or glossy, glow or not), scenery props, and
the caption chrome (kicker pill, HUD counter, caption card style). With no reference, default to a
dark matte ground, one strong accent colour, soft rim light and big white captions with a dark outline.

## Steps
1. **Story.** Pick ONE running example that starts in the hook and carries the whole reel (for a
   Bloom filter: an Instagram username check, where one username gives a false positive).
   Structure: hook question -> why it is hard -> the idea as a simple analogy -> how it works step by
   step on the example -> the twist or edge case -> guarantee or limit -> one number -> real-world
   users -> a one-line rule to remember. 11-13 lines, each one or two short sentences. When the
   brief lists many topics to cover, give each its own line (14 lines max) and cut words, never speed
   up the voice.
2. **Lines** in `scripts/lines/<topic>.json`:
   `{"id","text","caps":[...],"voice":"<engine>:<voice>"}`. The `caps` count must equal the number of
   clauses in `text` (split at `, : . ! ?` and the Hindi danda). Check it with a small node
   one-liner, and check that every line uses the same `voice`.
3. **Voice** with the engine from Step 0, then run the voice check above and read the log.
4. **Build** in Remotion with `@remotion/three` (React Three Fiber). Start from a small
   `<Topic>Reel.tsx` and keep this skeleton:
   - one scene, one continuous camera; a shot table (`SHOT`) of camera positions and a function that
     eases between them (`camAt`) so every move flows into the next, no hard cuts
   - one hero object on screen most of the time, plus 2-4 side stations (input device, store,
     comparison, real users) that the camera visits
   - a `Label` component for object names (with `depth` so labels do not show through objects),
     a soft `Glow`, and an `Overlay` for captions
   - the audio block: one `<Audio>` per line, started by a `seg(id, k)` helper that returns the
     start frame of clause `k` of line `id` from the Whisper timings
   - every number the voiceover reads is computed in code and asserted
   - register the composition in `Root.tsx` at 1080x1920, 30 fps
5. **Check.** Render at `--scale=0.2 --muted`, build contact sheets, and fix anything that leaves the
   frame, labels showing through objects, or the caption card overlapping the 3D action. Respect the
   text safe zone.
6. **Final.** Full render (`--crf=17`), then encode:
   `-c:v copy -bsf:v h264_metadata=matrix_coefficients=1:colour_primaries=1:transfer_characteristics=1:video_full_range_flag=0 -colorspace bt709 -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart`
   Verify with `ffprobe` (h264, yuv420p, tv range, bt709, aac) and check loudness is near -14 LUFS.
   Save as `<Topic>_Explained_<Language>.mp4` in the user's reels folder (ask once if unknown; a
   new `_vN` for each round of feedback). Move intermediates to the Trash.
7. **Report:** file path, length, what the story is, which voice engine was used, and that the
   audio has not been listened to by a human.

## Requirements
Node 18+, Remotion with `@remotion/three`, `ffmpeg`/`ffprobe`, Whisper (any build with word
timestamps), and one voice engine from Step 0.
