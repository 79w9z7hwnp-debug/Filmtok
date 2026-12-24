# Filmtok daily video: production guide

TikTok account: FilmTok (@filmtok19). One new video a day, online at 12:00 Europe/Berlin, also as a YouTube Short.
Everything on screen and spoken is in ENGLISH. Talk to the owner in German, plainly, no dashes used as punctuation.

## What the owner approved
Video 001 "Hole Through The Earth" is the quality bar ("very good"). Same standard, new topic each day.
He rejected: flat 2D cartoons, the popcorn mascot (it is only the profile picture), a tame voice.

## Lessons from real numbers (these override the Format section)
Video 001 after 7 hours: 123 views, 96.6% For You, average watch time 11.0 s of 49 s, 15% watched to the end, 9 likes, 1 comment, 0 shares, 0 followers.
TikTok Studio: most viewers left at 0:01. Small sample, but the opening is the clear weak point. It was a slow, mostly white planet with a single small word.
Rules until better numbers say otherwise:
- Frame 1 is already the most extreme moment: the character in danger, close, moving, strong contrast. No slow establishing shot, no planet floating in space.
- The whole hook is readable at once: 3 to 6 big words at the top of the screen for the first 2.5 s, on top of the word captions.
- The voice starts within 0.1 s, with a hard sound hit on frame 1. First cut before 1.2 s, then a new picture every 1.5 to 2.5 s for the first 8 s.
- Length 22 to 32 s, not 49. Cut every line that does not raise the danger.
- Give a reason to stay early: tease the ending or show a countdown.
- One moment people want to send to a friend, and an ending that makes them argue in the comments.
- Test it: render the first 2 s as stills at phone size and ask whether a stranger would stop scrolling.
Every run: before writing, read the numbers of the earlier videos (Windsor get_data, connector tiktok_organic: views, average time watched, full watched rate, shares), add them to LOG.md and adjust. Change one or two things at a time so the effect can be seen.

## Format
- 1080x1920, 30 fps, 22 to 32 s, real 3D (three.js), deep movie-trailer voice, hard beat plus sound design.
- One insane "what if" sentence in second person as the hook, danger within 3 s, then steady escalation.
- A new picture every 2 to 4 s, a running HUD with real numbers (time, speed, distance), one funny detail, a moment of near silence, an ending that loops into the first line.
- One big caption word at a time (Poppins 900, white, key words yellow), at y about 1400. Keep the lowest 400 px and the right 120 px free of anything important.
- Original characters and designs only: no film clips, brands, known characters or real people. No gore, no real disasters or current tragedies, no politics.
- Check every fact and number: calculate it or look it up. Say what is assumed (e.g. no air resistance).

## Pipeline (copy studio/001_hole_through_earth to studio/NNN_topic, then rewrite)
Setup in a fresh workspace:
  pip install --break-system-packages "sherpa-onnx<1.13" "sherpa-onnx-core<1.13" soundfile scipy opencv-python-headless playwright
  (sherpa-onnx 2.x does NOT work with this voice model)
  npm i three@0.170, then copy node_modules/three/build/three.module.js and three.core.js (if present) next to scene.js
  curl -sSL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2 | tar xj
1. voice.py: script lines -> voice.wav and meta.json (word timings). Voice sid 17, pitch factor .93, speed 1.27.
2. phys.py: only if the topic needs a simulation.
3. scene.js: reuse jumper(), tunnel, noise, sky, ice, overlay and the bloom step; write new scenes, one per script block.
4. python3 film.py still 1,3,5 out.png : look at frames from EVERY scene before a full render. Usual faults: overexposure, the character cut off or hidden, text under captions, camera upside down.
5. snd.py -> mix.wav. Voice about 7 dB above music and 10 dB above effects.
6. Render in two halves at the same time (film.py r A B out.mp4), about 9 minutes. Run it in the background and poll.
7. Concat, add sound with loudnorm=I=-14:TP=-1.2, then re-encode to stay under 50 MB: -crf 21 -maxrate 9M -bufsize 18M -movflags +faststart.
8. Look at a contact sheet of the finished file, check duration, sound and size.

## Posting
- Commit the video to videos/NNN_topic.mp4 on main, push, and use
  https://raw.githubusercontent.com/79w9z7hwnp-debug/Filmtok/<commit sha>/videos/NNN_topic.mp4
- Windsor.ai for Social Media, connector tiktok_organic, action create_video_post, account FilmTok.
- Caption: one short hook question, "(AI voice)", about 5 hashtags. English.
- YouTube Shorts: the same file, same day, connector youtube, action upload_video, public, made_for_kids false. Title is the hook, under 70 characters. Description short, with "AI voice, animated" and 3 hashtags including #shorts.
- The repo is public: no email addresses, account ids or other private data in it.
- Before posting: read LOG.md and Windsor's action history. Never post twice on one day and never repeat a post whose result is unclear.
- After posting: add a line to LOG.md and push.

## Topic ideas (take the next unused one, or a better one)
1. The Moon is getting closer every single day (tides, then it fills the sky, Roche limit)
2. The Earth just stopped spinning (everything keeps moving at up to 1,670 km/h at the equator)
3. You shrink by half every second (living room, dust, cell, atom)
4. You fall into Jupiter
5. The oceans drain away: walk to the bottom of the Mariana Trench
6. The Sun switches off (8 minutes and 20 seconds until you notice)
7. Gravity doubles every hour
8. You are one second ahead of everyone else
9. A single grain of sand hits Earth at almost light speed
10. You ride an elevator to space
