# Filmtok daily video: production guide

TikTok account: FilmTok (@filmtok19). THREE new videos a day (owner's decision, 2026-12-24), online at 12:00, 17:00 and 20:00 Europe/Berlin, each also as a YouTube Short.
Everything on screen and spoken is in ENGLISH. Talk to the owner in German, plainly, no dashes used as punctuation.

## What the owner approved
Video 001 "Hole Through The Earth" is the quality bar ("very good"). Same standard, new topic each day.
He rejected: flat 2D cartoons, the popcorn mascot (it is only the profile picture), a tame voice, the voices onyx and fenrir.

## Lessons from real numbers (these override the Format section)
Video 001 after 7 hours: 123 views, 96.6% For You, average watch time 11.0 s of 49 s, 15% watched to the end, 9 likes, 1 comment, 0 shares, 0 followers.
TikTok Studio: most viewers left at 0:01. Small sample, but the opening is the clear weak point. It was a slow, mostly white planet with a single small word.
Rules until better numbers say otherwise:
- Frame 1 is already the most extreme moment: the character in danger, close, moving, strong contrast. No slow establishing shot, no planet floating in space.
- The whole hook is readable at once: 3 to 6 big words at the top of the screen for the first 2.5 s, on top of the word captions.
- The voice starts within 0.1 s, with a hard sound hit on frame 1. First cut before 1.2 s, then a new picture every 1.5 to 2.5 s for the first 8 s.
- Length 25 to 40 s, not 49. Cut every line that does not raise the danger.
- Give a reason to stay early: tease the ending or show a countdown.
- One moment people want to send to a friend, and an ending that makes them argue in the comments.
- Test it: render the first 2 s as stills at phone size and ask whether a stranger would stop scrolling.
Every run: before writing, read the numbers of the earlier videos (Windsor get_data, connector tiktok_organic: views, average time watched, full watched rate, shares), add them to LOG.md and adjust. Change one or two things at a time so the effect can be seen.

## THE FORMAT THAT WINS RIGHT NOW: "locked window on a dying world" (studied 2026-12-24, second round)
Strongest what-if 3D videos found. All of them look like real time 3D, so our pipeline can do this level.
| Video | Likes | Shares |
|---|---|---|
| Sun explodes, seen from a beach balcony (@lunarcheeseee, 80 s) | 2.1M, 22.5K comments | 135K |
| Moon crashes, seen over roofs and a bay (@lunarcheeseee, 80 s) | 1M | 56K |
| Black hole comes, seen from a beach at night (@moon2animation, 80 s) | 869K | 51K |
| You double in size every 2 s (@ifinity3d, 60 s) | 174K | 6K |
How they are built:
- ONE place, ONE camera for the whole video: the viewer's own eyes on a balcony or roof, with a rail at the bottom of the frame as an anchor. Tiny hand-held sway, slow tilt, no cuts.
- A huge deep scene full of small living things: 100+ people, umbrellas, boats, birds, lit windows. The eye always finds something new.
- Horizon at about 40 to 45% of the height, big sky on top, because the threat comes from the sky or the sea.
- Frame 1 is calm and beautiful with the question in the middle, but the counter already runs fast.
- One counter that runs through the whole video. We do it with our switch, number and ticks.
- (Their type and tone are THEIR signature. We do not copy them, see OUR OWN LOOK.)
- The change is continuous and physical: light, shadows, water level, people start to run, things catch wind. Something gets worse every 3 to 5 s.
- The dread comes from knowing before the people in the scene do.
- Caption of the post tells the whole story in 3 sentences and ends with a question.
This format has priority. The first-person fall with a counter is the second choice.
Do not copy their places, objects, scripts or topics one to one. Find our own events and places.

### Topics in this format: what pulled and what flopped (likes, 2026-12-24)
Pulled: a thing vanishes for a short time and COMES BACK (water gone 5 s: 111K, oceans gone 60 s: 89K); something huge arrives (sun, moon, black hole: 0.9 to 2.1M); you are lost at sea at night (48K); absurd but simple swaps (574K).
Flopped: vague questions ("what could the ocean be hiding": 55), history retold (67), the same idea a second time.
So: one event, one clear rule, a countdown until it ends or arrives.

### Our own template: studio/002_gravity_off (start here, not at 001)
three.js world with 270 people, cars, umbrellas, boats, water blobs, sky and sea shaders, warm fog, bloom and film grade in one file. About 2 s per frame, 40 s of video render in about 25 minutes with two processes. film.py still 1,5,9 a.png gives a contact sheet.
Reuse the helpers (inst, prop, fly, person, fogPatch, tex, hud). Build a NEW place and a new time of day for each topic: never the same beach twice in a row.
VOICE FOR ALL VIDEOS (owner's decision, 2026-12-24 03:28): Kokoro sid 2 "bella", energetic woman, pitch factor 1.0, speed 1.13 to 1.27, chain as in studio/002_gravity_off/voice.py. Do not use onyx (001) or fenrir any more.
OUR OWN LOOK (owner's demand, 2026-12-24: "it looks too much like @lunarcheeseee, the texts must not be stolen"). Never use their sentences, their counter at the left edge or their quiet poetic tone.
- Drawn as a separate transparent layer (overlay.js, film_ov.py), so texts can be changed without rendering the 3D again. Render the 3D clean first (window.NOHUD).
- Type (owner's decision, 2026-12-24 03:48): the serif is back. Crimson Text, italic for spoken lines (96 px), regular for the opening question, numbers and end card. White with soft dark shadow, key words yellow #ffd43b, ice blue #8ff0ff in cold scenes. Poppins Medium for the switch label and stickers. Not Lilita One, no thick outlines.
- Top centre: a dark pill with a real SWITCH for the thing of the day (GRAVITY on/off, OCEAN, SUN, ELEVATOR ...) plus a big number, below it 30 ticks that disappear one by one, facts as tilted stickers.
- Words pop in when they are spoken and then behave like the topic: here they lose gravity and float off. Freeze them, melt them, blow them away in other topics.
- Tone: cheeky, direct, second person, short. "Your coffee leaves first." "Congrats! You can fly." Always write new sentences, never translate or rephrase other people's lines.
Sound follows the physics (outside sounds die as the air thins). Silence just before the big hit.

## What the winners do (studied on TikTok, 2026-12-24, stills and captions, no sound)
Use these as craft lessons. Never copy their characters, scripts, names or shots.
| Video | Likes | What it does |
|---|---|---|
| "POV: You wake up as a pyramid builder" (@timeportals) | 2.5M, 201K shares | 14 s. First person, own feet and hands in every shot, hook text on frame 1, loops cleanly |
| "POV: You wake up as Cleopatra on her last day" (@avbootcamp) | 1.1M | 28 s. First person, a new place about every 3 s, one short title line per shot |
| "The Quiet Hour" (@the.rules.at.3am) | 52K (marked promotional) | 88 s. Clock and countdown on screen from frame 1, one simple rule, somebody breaks it at once |
| "What if you fell through a hole in the EARTH?" (@almostreel.lab) | 32.6K | 44 s. SAME topic as our 001. First person, already falling at 0:01, phone call with a worried friend |
| "World froze in 100 days" (@the.stick.animator) | 27.8K, 2.3K comments | Earth freezing at 0:01, viewer gets a budget and must decide, stops as Part 1 |
| "Buried alive" (@worstcase.stories1) | 11.3K | Trapped at 0:01, oxygen meter that falls |
Why 001 lost against the same topic: we watched a small figure from outside in front of a white planet. They put the viewer inside the fall within one second.
Rules from this (they come before the Format section):
1. FIRST PERSON is the default. The camera is the viewer's eyes, hands (and feet) visible in nearly every shot, always moving. Outside shots only as short inserts.
2. Second 0: the bad thing is already happening. Hook text readable on frame 1.
3. One big counter at the top from the first seconds to the end (depth, floor, oxygen, time left). It must always change, with one or two small values below it.
4. A second voice. Somebody reacts, warns and jokes in short lines, captions in another colour. Invent our own (never a friend on a phone called Jess). Use a second Kokoro voice.
5. Strong colour change per stage (grey, black, orange, white, blue), so every swipe-in second looks different.
6. Start from something everybody knows (a bed, a lift, a phone), then make it impossible.
7. A twist that corrects what people believe, then an ending in the last second that hurts or is funny, ideally looping to frame 1.
8. Length 25 to 40 s is fine when the counter keeps running. Do not pad.
9. Captions: 2 to 4 words at a time, key word yellow, at about 68% of the height.
Warning: the same creator used the same recipe for a black hole one day later and got 86 likes. The recipe helps, the topic and luck decide too. Prefer everyday places over plain space.

## Plan for 002 (2026-12-24): "What if your elevator never stopped going UP?"
First person in a lift. Frame 1: hand hits the button, the panel sparks, the floor number is already racing. Counter: FLOOR, below it height and outside temperature. Second voice: the polite lift announcer, who stays calm while everything goes wrong.
Glass lift so the stages show: city, clouds, higher than Everest, passenger jet passing, black sky, stars, curved Earth. One floor = 3 m; check every number before use (Everest, cruising height, about 19 km where water boils at body temperature, 100 km edge of space, space station height).
Twist: at the height of the space station you do NOT float, gravity there is still almost 90%. Stations float because they fall around Earth. Then the doors open. Loop: announcer says "Going down" and it cuts to frame 1.
Change it only if a better idea comes up. Build it to look much better than 001: detailed lift interior, reflections, real light, good hands. Check the hands closely in stills, bad hands ruin it.

## Format
- 1080x1920, 30 fps, 25 to 40 s, real 3D (three.js), the voice named above, music plus sound design.
- One insane "what if" sentence in second person as the hook, danger within 3 s, then steady escalation.
- A new picture every 2 to 4 s, a running HUD with real numbers (time, speed, distance), one funny detail, a moment of near silence, an ending that loops into the first line.
- Captions in our own look at y about 1235. Keep the lowest 400 px and the right 120 px free of anything important.
- Original characters and designs only: no film clips, brands, known characters or real people. No gore, no real disasters or current tragedies, no politics.
- Check every fact and number: calculate it or look it up. Say what is assumed (e.g. no air resistance).

## Pipeline (copy studio/001_hole_through_earth to studio/NNN_topic, then rewrite)
Setup in a fresh workspace:
  pip install --break-system-packages "sherpa-onnx<1.13" "sherpa-onnx-core<1.13" soundfile scipy opencv-python-headless playwright
  (sherpa-onnx 2.x does NOT work with this voice model)
  npm i three@0.170, then copy node_modules/three/build/three.module.js and three.core.js (if present) next to scene.js
  curl -sSL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2 | tar xj
1. voice.py: script lines -> voice.wav and meta.json (word timings). Voice sid 2 (bella), pitch factor 1.0, speed 1.13 to 1.27.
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
- Before posting: read LOG.md and Windsor's action history. One video per slot (12:00, 17:00, 20:00), never the same video twice, and never repeat a post whose result is unclear.
- After posting: add a line to LOG.md and push.

## Slots and the queue
- Each slot has its own run. Write the slot into every LOG.md line (for example "2026-12-24 17:00").
- QUEUE.md lists finished videos that wait for a slot. If a video waits for your slot, check it and post it instead of building a new one, then mark it as posted. With time left, use it to build ahead for the next empty slot.
- Runs can overlap. Always git pull --rebase before committing, and take a topic by writing it into QUEUE.md as "in work" and pushing BEFORE building.
- Keep each video file under 25 MB, the repo grows by three files a day.
- A missed slot is better than a bad video.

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
