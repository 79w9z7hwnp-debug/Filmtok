# Filmtok daily video: production guide

TikTok account: FilmTok (@filmtok19). THREE new videos a day (owner's decision, 2026-12-24), online on TikTok at 12:00, 17:00 and 20:00 Europe/Berlin. YOUTUBE: only ONE a day for now, the 17:00 video (owner's decision, 2026-12-24 04:02, trial phase). The 12:00 and 20:00 videos do not go on YouTube.
Everything on screen and spoken is in ENGLISH. Talk to the owner in German, plainly, no dashes used as punctuation.

## STOP, READ FIRST (owner, 26 Dec 01:05): "Don't let him sniff" (plan 008) IS DROPPED. DO NOT BUILD IT, DO NOT POST IT.
His words in short: he does not get the point of the video, who cares about "1,000 years back", make videos that people are interested in. Plan 009 ("Don't look down", ten times higher per look) has the same weakness and is on hold too.
TEST FOR EVERY IDEA FROM NOW ON, before any building:
1. A stranger understands it from the title alone in one second, without learning a rule.
2. It is a situation people know or fear themselves, and they want to know how it ends.
3. Say it to a friend: does he ask "and then?" If he asks "huh?" or "so what?", drop it.
4. There is proof that people watch this kind (views on comparable shorts), not only that nobody has made it. "No copies found" can simply mean nobody cares.
This wins over every older topic order in this file.

WHAT PEOPLE DO WATCH (views read on 26 Dec, two small channels): train never stops accelerating 6.4M, air turns into water 2M, you keep dropping your phone 1.9M, elevator falls from the top floor 1.6M, forgot where you parked 1.2M, plane window breaks 1M. The same channels with odd ideas: fish can fly 83K, pop star shrinks with every beat 99K, Earth turns to glass 106K. So: a known everyday thing goes wrong and gets worse.
Checked for us: Ferris wheel breaks loose = clear idea but about ten clips around 1K to 1.4K, DROPPED. Roller coaster bar opens during the ride = several clips with 24K, 25K, 34K, 39K and 53K, others under 3K, so interest is there but it needs a strong film.
OWNER ABOUT 008: "Schön besser". This is the direction: known danger, two friends with faces, jokes, clear end.
NEXT FILM IS PLANNED: studio/plan_010/PLAN.md (both pilots pass out).
LENGTH, corrected 26 Dec 02:55: our rule "20 to 25 s" is only for one single gag. When the title is a question with several steps ("can you land it?"), 50 to 60 s can work: the three big pilot films last 54, 73 and 87 s, the 444K diving board film 35 s. Every 5 s needs a new problem or joke.
SAME QUESTION, VERY DIFFERENT RESULT: pilots pass out 5M, 102K, 84K and many times about 1K. A good topic only opens the door.
Other topics checked at 02:50: bungee rope breaks 6M (old), "jumping without a rope" 412K in 11 hours, long rope mostly about 1K. Car brakes fail downhill: ten or more clips, nearly all 1K to 2.5K, one truck film 62K. Brakes DROPPED.

BUILT AS 008 (26 Dec, 02:00, studio/008_coaster_bar, people, train, track and park can be reused; about 1.3 s per frame in full size with two processes). The owner said: decide yourself what is interesting. Topic was: "Was, wenn dein Bügel in der Achterbahn aufgeht?" / "What if your roller coaster bar opened?" First person, your own hands on the bar, it clicks open on the way up, you see the drop. No injuries shown, funny ending. Next films: same test, same kind of topic, people with faces and reactions in it.

## TWO TIKTOK CHANNELS (owner's decision, 2026-12-24 evening)
- FilmTok (@filmtok19): English. Waswenn.0202: GERMAN. Every slot (12:00, 17:00, 20:00) posts the SAME video on both, at the same time, each in its own language. Never the English file on the German channel or the other way round. YouTube stays English and only at 17:00. Starts with 005, videos 001 to 004 are not posted again in German.
- Render the picture once WITHOUT text (film.py), then make two text layers, two voices and two mixes. The German version costs about 10 minutes extra. Example: studio/005_shrinking_cat (voice_de.py, overlay_de.js, ov_de.html, OV=ov_de python3 film_ov.py r 0 N ov_de.mov, python3 snd.py voice_de.wav mix_de.wav).
- Anything written inside the 3D scene (signs) should work in both languages or be left out.
- German voice: Supertonic 3, sid 3 (female, MIT licence), speed 1.10 to 1.24, setup in the head of voice_de.py. It needs a newer sherpa-onnx in its own folder, Kokoro keeps the old one. Do not use the piper voices dii and miro, they forbid commercial use.
- Write German like people talk, short, du form, not translated word for word. Decimal comma, German units and labels, ß and umlauts. Spoken German is longer than English: check that each line ends before the next one starts.
- check_speech.py lets a speech recogniser listen to the finished files. Unclear words get another wording.
- German caption: one hook, a question at the end, "(KI-Stimme)", exactly 5 German hashtags.
- File names: videos/NNN_topic.mp4 and videos/NNN_topic_de.mp4. Keep numbers of both channels apart in LOG.md.

## CHECKLIST FOR THE NEXT VIDEO (short version of everything learned on 2026-12-25; where older text below says something else, this wins. Owner's decisions always stay)
1. TOPIC: follow the CORRECTION section right below. An order to the viewer, first person, a feeling, one big number. Search for copies again first, also with other words.
2. FIRST SECOND: the animal's face big in the picture, 2 to 4 words of hook, voice from 0.1 s, first change at 1 s. Rule spoken by 3 s.
2b. SECONDS 1 TO 5 ARE OUR BIGGEST HOLE (measured 26 Dec). Share still watching at 1 s / 3 s / 5 s: 005 EN 74/43/35, 006 EN 80/48/34, 007 EN 81/52/42, 007 DE 80/59/51. What is on screen then: the cat is one single shot for 6 s, the snowman one shot for 3.5 s, the puppy sits in the same frame from 1.0 to 5.5 s and only the light changes. So more than half leaves while the picture stands still. This fits, but is not proven: only a video with a faster start shows if it is the reason. RULE FROM NOW ON: 5 clearly different shots in the first 6 s (other distance, other angle or other place), no shot longer than 1.3 s before second 6, text not on screen as a full sentence for 3 s. Check before posting: a strip with 2 pictures per second for the first 6 s; if more than 3 neighbours look alike, change it.
2c. NO STATUES (owner, 26 Dec, about a draft of 008: "Totes Video"). In every shot the animal must DO something with its whole body: run, hop, shake, jump at the camera, chase, and somebody must react to it. Turning the head and wagging is not enough. Hop with stretch and squash: hop() in studio/plan_008/build/scene.js. Measure with mot.py: shots under about 8 are quiet, use them only on purpose (sad or tender moment).
3. MIDDLE: new picture about every 2 s. The animal is in every scene. Before second 15 a moment that makes people think of their own pet.
4. BIG MOMENT: 0.3 to 0.5 s of near silence before it.
5. LENGTH: 20 to 25 s as a test. The end leads back into the first line.
6. TEXT: nothing under 48 px. Look stays as the owner approved it.
7. CAPTION: hook, one question, "(AI voice)" or "(KI-Stimme)", exactly 5 hashtags. AI label on.
8. AFTERWARDS: compare with 007: still watching at 5 s (EN 42%, DE 51%), watched to the end (EN 11%, DE 16%), shares (0).
Not more than one runaway machine or one dog per day. Never copy topics, titles, shots or lines of other channels.

## CORRECTION 2026-12-25 23:35: TOPIC ORDER (wins over every other order in this file)
I went through ALL 48 listed videos of @MezloxAnimates and a second cat channel. Our two favourites are TAKEN:
- Tail wagging: "What If A Dogs Tail Wiggled Faster Every Second?" 662K. DROPPED.
- Cat fur that fills the flat and bursts out of the windows: "What If Your Cat Got 2x Fluffier Every Second?" 16K, the still shows exactly that picture. Plus husky fur 951K, sheep wool 3.7M. DROPPED.
- "Do not say walk": ten or more clips, mostly 1K to 7K. DROPPED.
- Cat longer (102K), cat zoomies faster (64K), cat in smaller boxes, cat bigger: all taken.
RULE: "animal X does Y twice as much every second" is a full market. One strong channel owns it, copies mostly end around 1K. We learn its craft, we do not enter its topics.
Craft worth knowing: 46 of its 48 listed videos have more than 250K. The biggest ones show the BODY doing something absurd: pufferfish 4.1M, wool 3.7M, worm 3.5M, pigeon poop 3.1M, cheeks 2.7M, dog holds on 2M, owl head 1.8M.
OUR OWN LANE is what worked in 007 and what they do not have: an order to the VIEWER ("Don't blink"), first person, a real feeling, time as the big number.
1. DROPPED by the owner: "Don't let him sniff." Full plan with script in both languages, pictures and facts: studio/plan_008/PLAN.md. "Every step goes back in time" is taken (best 45K), the sniffing version was not found in two searches.
   Balloon "do not let go": ten or more clips, mostly 1K to 5K. Dropped.
   Also dropped: snooze that costs years (fifteen clips, nearly all around 1K), "do not turn around" (horror, many).
   GERMAN HIT THIS MONTH: "Muss ja." with the tiler Heiko Kretschmar, low poly 3D from Blender, voices with AI help, written by one person. First regular episode on 4 December, by 16 December 26.3M views and 159,552 followers by its own count, about one clip a day. What carries it: one character who comes back every time, dry everyday humour, calm pace, local detail. Do not copy him, copies are already around. For us: a star who returns is worth more than a new animal in every video. Test: the puppy from 007 comes back.
2. Look for more orders to the viewer with an animal ("Don't look away", "Don't let go"), check for copies first. Things that come closer when you blink or look away already exist.
3. Between dog videos: one non-animal video.
Loops: replays can add watch time, but CapCut notes that no platform has confirmed a bonus for the loop itself. Do it when it fits the story, not as a trick.
Voice: a TechSmith test (768 people, teaching videos) found that good voice quality counts more than AI or human. A UBC study of TikTok found less engagement with AI voices. So: clean sound, real pauses, lively pitch, no flat reading.

## BIG FINDING 2026-12-25 23:40: WHO ACTUALLY SEES THE ENGLISH VIDEOS
- TikTok, FilmTok, video 001 (the only one with country data so far): 84% of viewers in TURKEY, 9% in Germany, under 1% in the USA. So an English video ran in front of people who mostly do not have English as their language. That can explain much of the weak watch time. Check the other videos as soon as TikTok delivers their countries (field video_audience_countries_country).
- FilmTok's 259 followers come from the old film clips and are spread over the world (Indonesia, Philippines, France, Mexico and so on, Germany 2%).
- YouTube, same video 001: USA 454 of the 1,031 views in the ten listed countries, then India and Philippines 165 each. There the English version reaches English speakers.
- TikTok says it uses, among other things, region, the language setting of the author, device language and above all behaviour. Tools that post through the official interface use the country the ACCOUNT is registered in, not the place of posting (Metricool about its own posting, ours works in a similar way, not verified).
What follows: judge the English TikTok numbers with care. English belongs on YouTube first. On TikTok the German channel is the better bet as long as its viewers are in Germany: check that too.

## PROOF THAT IT WORKS IN GERMAN (26 Dec, about 00:00)
@Dash.animations1 on YouTube: 355 subscribers, 6 videos, German, plain low poly 3D. Views: diving board throws you higher every jump 443K, e-bike that does not slow down 164K, swimming pool that gets deeper 122K after 8 hours, drop tower 25K, suspension bridge 14K, swing 6.6K. Title always "Was, wenn ...", on the picture a small line for the place and two or three big words ("Immer höher?", one word in red).
What we take as principle: German everyday places (Freibad, village, mountains), very short picture text. CORRECTION after looking at all six stills: the two best (444K and 164K) are first person and show your OWN FEET or OWN HANDS in the still. Third person: 125K and 25K. The two weakest (14K and 6.6K) show neither a body nor a figure, only the place. Only six videos, so a hint, but a cheap one to use: hands, feet or leash visible in the first frame and in the cover. The best one is 35 s long, so length alone is not what holds us back. It has only about 0.3% likes, our 007 DE has 3.6%. We do not use their topics (board, e-bike, pool, tower, bridge, swing are taken).
Be careful, this channel is an exception: most German "Was wäre wenn" shorts we saw in the same searches have 0 to 4K views (growing for ever 6, half as big every hour 31, twice as big every day 4.2K, 100 times bigger 1.9K). Difference we can see: the weak ones are abstract (you grow, you shrink), the strong ones start at a real place everybody has been to, and that one thing gets out of hand.
Checked on YouTube on 26 Dec and NOT worth building: sled that gets faster (3 to 2.1K views), endless escalator (about 1K to 2.7K on the first results), ski lift faster or higher (most 1K to 8K), Döner that doubles (1.3K, 1.4K, 582), bottle return machine (almost all under 8K, best 14K). A place everybody knows is not enough on its own.
BIG CHANCE: we have no German YouTube channel. Three German films are finished (005, 006, 007) and only sit on TikTok, two of them with 0 views. The owner would have to create the channel and connect it. Until then nothing is posted there.
Second ready plan, without an animal: studio/plan_009/PLAN.md ("Don't look down").
NEVER build breath holding challenges: too close to the deadly blackout challenge.

## SECOND WAY THAT WORKS IN GERMAN: THE VIEWER DECIDES (26 Dec, about 01:00)
@deinewahlpov (YouTube, 6.29K subscribers, 38 videos): simple 2D figures, you are the main character "Leon", every story has 3 or 4 parts and the comments choose A or B. 33 of 38 videos have 10K views or more, the middle value is 35K, the best 520K. Middle value by part: part 1 60K, part 2 28K, part 3 20K, part 4 36K. So part 1 brings new people, later parts lose about half and still do well.
Title formula: everyday moment + "aber" + something impossible ("Dein Lehrer klopft an die Tür... aber er steht schon vor dir"). The 520K one has 239 comments. That is what we lack: we have 0 or 1.
@kaya_storys (164 subscribers) changed from fact videos (1.4K to 6K) to such stories: 16K, 23K, 12K, then 4.6K, 1.3K and 4.5K. Helps, but wears off when a story gets long. First copies of the format are already around, some with only about 1K.
FOR US, cheap test without changing our style: a real choice at the end, spoken and as text, and the next dog video starts with what won. 008: "A: weiter schnüffeln lassen. B: nach Hause." / "A: let him sniff. B: go home." Only ask when we really do it. No zombie or school stories, no copy of the A/B phone.
Idea "your dog barks at the door but he lies next to you" is already taken (1.1K, similar one 5.6K).

## NEWEST FINDINGS (2026-12-25 23:00, read before choosing a topic)
**Numbers after 3 hours for 007 (dog, every blink):** German 1,004 views, 36 likes, 3 new followers, 14.7 s average watch. English 255 views, 13.5 s. Still watching at 5 s: 51% German, 42% English. Compare English 005 (cat) 35% and 006 (snowball) 34%. English 007 held people longer at 5 s but only 11% watched to the end (005: 19%, 006: 17%). One video is no proof, treat it as the best current guess.
What to try next: an animal with a face close to the camera from frame 1, one simple rule, a clear emotional arc. Tighten the second half.
**Shares are 0 on every video.** Build in one moment people want to send to a specific person ("this is your dog"), and put it before second 15.
Research on sharing: a 2026 University of Chicago thesis (5,645 TikToks) links surprise and fear to more shares and comments, the effect is small. A UK field study found people send videos that remind them of someone they know. So: one real surprise plus a "that is exactly my dog" moment.
**Best explanation so far for the 0 views of 005 DE and 006 DE (23:55): they look like copies.** Measured: English and German picture are 96 to 97% identical (SSIM at small size), and the German file went online 16 to 21 seconds after the English one, from a brand new account. But 007 DE came 15 seconds after its English twin and was shown normally, so time distance alone cannot be the reason. The one difference we know is the AI label: 007 DE had it, 005 DE and 006 DE did not. The English 005 and 006 had no label either and were shown, so that is not proof. ALWAYS set the AI label. TikTok's rules make "unoriginal or reproduced" uploads without new creative edits ineligible for the For You feed, and several guides describe the same effect for one video on two accounts. The files themselves are technically fine, 005 DE opens and plays for logged out visitors. 007 DE came through although it was just as similar, so this is not proven. The app can show the reason: video, analytics, notice that it is not eligible for recommendation, there is also an appeal.
Confirmed in the traffic sources (26 Dec, about 00:00): 005 DE and 006 DE have 0% "For You" and 100% own profile. 007 DE has 99.5% "For You". So TikTok never showed 005 DE and 006 DE to anybody, the content was not judged by viewers. WHY it did not show them is still open (copy, new account or missing AI label). Check "For You" share about 2 hours after every German post: 0% means not distributed.
WHAT TO DO FROM NOW ON: make the German film a real own version, not only new text. Own first 3 seconds (other camera angle or other scene), own order or place in at least two scenes, own colour mood. This is honest variation, never tricks like mirrored pictures or changed metadata. RECOMMENDED, but the owner decides because he wants both at the same time: German first, English a few hours later or only on YouTube.
**German 005 and 006 still have 0 views.** Reason unknown. The owner checked: both are normally online. Do not delete or repost before 72 hours are over (2026-12-28), blogs warn that reposting the same file can count as a duplicate. 007 was the first one with the AI label. Keep using the label.
**Topic check (YouTube Shorts search, 2026-12-25):**
- FULL, do not build: washing machine, hamster or pet that keeps growing (one hit with 487K, a dozen copies mostly around 1K), shadow that is late or early, every door is another year or place, car wash that never ends.
- DROPPED: dog brings back something bigger after every throw (too close to a video with 893K views on another channel).
- **SECOND, only with a new angle: the dog walk that goes 1,000 years back with every step.** Corrected 23:10: "how wolves became dogs" is crowded (one hit with 20.8M views, about ten recent copies, mostly under 2.1K). So never title it wolf becomes dog. The hook is the walk, the leash in your hand and the changing world, the wolf is the surprise at the end.
  Facts: oldest dogs proven by DNA about 15,800 (Turkey) and 14,200 years (Switzerland), studies of March 2026. Estimates for the split from wolves differ a lot, one 2015 study says 27,000 to 40,000 years. So at 1,000 years a step he is still a dog after 14 steps, and the wolf comes roughly between step 27 and 40. Say "about".
- FULL too (checked 23:10): New Year countdown that does not stop at zero (a dozen clips within days), bed that sinks or will not let you go.
- Checked 23:15. FULL: water slide that never ends (a dozen, best 29K, most 1K to 6K), cable car or elevator cable that snaps (a dozen, best 3.1K), "do not wake the dog" (several, all around 1.3K), dog that drives a car (several, around 1K).
- HOT but taken: "What If Your Cat Kept Knocking EVERYTHING Over?" 328K views in 3 days, while other cat and table clips from the same days mostly stay under 5K. Do not copy it. What it suggests: a pet doing its typical annoying habit, only without limit. That is also the "exactly my cat" moment that people send around. 
- More habits to check for copies before building: cat sits on whatever you need, dog digs a hole and does not stop, cat wants out, in, out through the door, dog barks at the doorbell.
- Checked 23:20, the pattern "pet habit without a limit" shows up again: "What If A Dog NEVER Stopped Digging?" 493K in 5 days, an older one 51K, another 13K (other copies 7 to 816). Together with the cat (328K) that is two fresh hits. Digging itself is taken. Purring louder: taken by a few, best 1.2K.
- **NEW FAVOURITE, no copy found in one search: your dog's tail wags twice as fast every time you say "good boy".** Hook: "Don't say good boy." / German: "Sag nicht: Feiner Hund." One runaway number (wags per second), face always in the picture, every owner says these words. Escalation idea: cups fly, wind in the room, he lifts off like a helicopter, roof gone. End idea: silence, he looks at you, and you say it again (loops to the start). 
- Tail topic checked again (23:30): ONE similar clip exists, "What If Your Dog Never Stopped Wagging?" (1.5K views, 1 month old, its picture shows the dog hovering). So still open enough, but our rule must be the words "good boy", the title must not be theirs, and the helicopter must not be the main joke. Better main joke: you try NOT to say it, and somebody else says it.
- German search for "Hund nie aufhört": only one animated clip of this kind among the first results ("Hund NIE loslassen", 1.1K views). The German side looks much emptier than the English one. One search, so a hint, not proof.
- **NEW NUMBER 2, checked 23:35: you stroke the cat, and every stroke makes twice as much loose fur.** One search: only care tips, real cats, and "What If Your Cat Just Stopped Shedding?" (28K, the opposite). No clip where the fur keeps growing. Everybody with a cat knows it from the black trousers. We already have fur() and the cat from 005 as technique (new cat, new look). Number: kilos of fur. Escalation idea: trousers, sofa, flat full to the ceiling, fur bursts out of the windows, white street like snow. The cat sits in the middle in every shot, untouched, and wants more. End idea: she meows, your hand moves by itself (loops).
- Cat fur checked a second time (23:45): "your cat doubles every time you pet it" exists several times (all around 1K). So DROP the rule with the stroke. New rule: the cat only lies there and loses twice as much fur every second, starting on your black trousers. The fur grows, never the cat. Title must be about hair, not about petting.
- Open but only half checked: rooster that crows louder every time (the first results are fact clips, 1K to 5K).
- Weak: parrot that repeats everything (many, mostly 1K to 4K). Hiccups that never stop (five or more, all around 1K, with people).
- Order now: 1 tail and "good boy", 2 cat fur, 3 dog walk back in time. One dog and one cat in a row keeps the channel mixed.
- Do not post two dog ideas on the same day, and leave another kind of video between them.

**First 12 seconds compared, one still per second (005 EN, 006 EN, 007 DE):**
| | 007 dog | 005 cat | 006 snowball |
|---|---|---|---|
| Hook on screen | 2 words | 12 words | 3 words, then 8 more |
| First new picture | at about 1 s | at about 8 s, same shot until then | at about 3 s |
| Rule is said | about 3 s | 0 s | about 7 s |
| Face | big, all the time | big for 8 s, then gone | gone after about 5 s |
| Still watching at 5 s | 51% (EN 42%) | 35% | 34% |
Different topics and languages, so this is a guess, not proof. Test it in the next video:
1. Hook of 2 to 4 words, an order or a warning works ("Don't blink").
2. First clear change by 1 s, rule spoken by 3 s, then a new picture about every 2 s.
3. The face stays in the picture or comes back at least every 3 s.
4. The small counter lines are hard to read at phone size: make them clearly bigger or drop them.
**YouTube 23:10:** 001 1,407 views (68.6% average watched), 003 739, 006 only 3 after 6 hours. Check 006 again in the next run before drawing conclusions.

**@butwhatwouldhappen checked again, about 43 hours after the first look:** still only 9 videos, subscribers 12.7K to 13.3K. Old videos keep growing without any new upload: air turns into water 1.6M to 2M, train 6.1M to 6.4M, elevator falls 1.5M to 1.6M, plane window 958K to 1M. The weak ones (fish, glass, pop star) hardly moved. So on YouTube a strong video keeps earning, more uploads are not what carries this channel. Their winners all put the viewer in a danger people know (elevator, train, plane, no air).

**Craft check of our own files (23:25):**
- STAR GONE TOO LONG: in 007 the dog is out of the picture from about 16 s to 36 s, half of the video. In that time the English audience falls from 22% to 11%. Rule for the next one: the star is in every scene, also when he is changed, tiny or only his tail shows. No stretch over 3 s without him.
- TOO LONG: only about one in ten viewers sees the end at 34 to 39 s. Test the next video at 20 to 25 s, same number of ideas, no filler shots.
- TEXT TOO SMALL: label lines above and below the counter are 24 and 27 px. Common advice for 1080x1920 is at least 48 px. Make them 48 px or drop one. Spoken lines (70 px) and the number (108 px) are fine.
- SOUND LEVEL IS FINE: all videos at about -14 LUFS and loud from the first half second. But loudness hardly changes (range about 2 to 5 LU), so big moments do not hit. Put 0.3 to 0.5 s of near silence before the biggest moment.

**TWO CHANNELS THAT PROVE THE PATTERN (YouTube, 23:20, titles, stills and views only):**
- @MezloxAnimates: 19.1K subscribers, only 61 videos, 3D like ours, one big counter at the top, short white lines. Formula: one ANIMAL, its typical habit, and it never stops. Worm keeps growing 3.5M, squirrel stuffs its cheeks 2.7M, dog never lets go 2M, anthill 1.9M, dog fetching 893K, beaver dam 717K, seal balances everything 604K, dog digging 493K. Of the 17 newest whose titles were read, 15 are above 300K, the two newest 88K and 8K.
- @Infinite_Curiosityyyy: 5.84K subscribers, 96 videos. True stories: the ones listed got 2K to 30K. Then it switched to small daily annoyances without a limit: phone keeps dropping 1.9M, forgot where you parked 1.1M, cat knocks everything over 328K, scrolling on the toilet 304K. Others of that kind stay at 4K to 65K, so it is no guarantee.
What we take (principle only, never their topics, titles, shots or lines):
1. Everybody knows it from daily life in one second. No explanation needed.
2. One action, no limit, one number that grows. End far beyond reason.
3. The animal does the action in every shot. That also fixes our "star gone too long" problem.
4. A small channel can do this: neither has 20K subscribers.
CONSEQUENCE: "dog brings back something bigger" is too close to their dog fetching video (893K). Dropped. The tail wagging idea stays number 1, run the topic check again before building.

**Caption, length and number of posts (studies read 23:40, all show links, not proof):**
- HASHTAGS: TikTok takes at most 5 per post since 2025, further ones are only plain text. Our captions had 7 to 8. From now on EXACTLY 5, no more. Buffer (9.5M posts): 5 hashtags about 18% more reach than none, 3 about 11%. One of them #fyp, the others about the content. This replaces "5 to 7" in older text.
- LENGTH: studies disagree. Virlo (70,787 videos, Oct to Nov 2026): under 15 s 1.40 times the views of similar videos, 15 to 30 s 1.03, 30 to 60 s 0.82. Buffer and Socialinsider: 1 to 3 minutes get the most views. Ours are 34 to 39 s, the weak range in Virlo's numbers. So the 20 to 25 s test makes sense, a 12 to 15 s one with a loop is worth a try after it.
- HOW MANY PER DAY: Buffer (11.4M posts): 11 or more posts a week go with up to 34% more views per post than one a week, the normal post stays near 500 views, but the best tenth reaches about 10,000 instead of 3,700. So three a day is no mistake on TikTok as long as quality holds. A smaller analysis sees weaker engagement from three a day. A bad filler video still is not worth it.

## What the owner approved
Video 001 "Hole Through The Earth" is the quality bar ("very good"). Same standard, new topic each day.
He rejected: flat 2D cartoons, the popcorn mascot (it is only the profile picture), a tame voice, the voices onyx and fenrir.

## READ THIS FIRST: topic check and what breaks out (studied on YouTube, 2026-12-24 about 04:00; titles, thumbnails and view counts only, the videos do not play in the cloud browser)
**The market is full of clones.** Searched on YouTube Shorts: elevator that never stops going up (15+ copies, best one 421K, the others 4 to 1.4K), it never stops snowing (12+), friction gone for 10 s (15+), all lights out (15+), clouds fall (15+), gravity off for 30 s (10+), transparent or frozen ocean (15+), snow globe (20+), Ferris wheel speeding up (3K and 11K). Nearly all copies stop at about 1,000 to 1,400 views, which looks like a first test audience that did not stay.
**TOPIC CHECK, required before building:** open youtube.com/results?search_query=<topic>+shorts in the cloud browser. More than about 5 clips with the same question in the last two months: drop the topic, or change place, viewpoint and rule so much that the title is different too. Never use a title that already exists word for word.

**The channel that breaks out:** @butwhatwouldhappen, only 9 videos, 12.7K subscribers, about 11M views, every video above 80K. Low poly 3D, serif type, counters at the left. So plain graphics are no obstacle, and 9 good videos beat 90 fast ones.
| Its topic | Views |
|---|---|
| train never stops accelerating | 6.1M |
| air turns into water for 10 s | 1.6M |
| elevator falls from the top floor | 1.5M |
| plane window breaks | 958K |
| elevator never stops going up | 421K |
| car never stops accelerating | 347K |
| Earth turns into glass, giant pop star, flying fish | 81K to 104K |
What we take from it (the principle, never the topics, shots or lines):
1. An everyday machine or vehicle that everybody has sat in, and exactly ONE number that runs away. That beats surreal nature events by 4 to 60 times.
2. Tight space with other passengers close to the camera who react. Fear comes from them, not from the landscape.
3. Two counters: the runaway number and a second one that shows how little time or room is left.
4. The danger is one everyone has already imagined once.
This is a small sample from one channel. Treat it as the best current guess and compare it with our own numbers.

**Risk on YouTube:** the "inauthentic content" rules are aimed at mass-produced, repetitive uploads and are judged for the whole channel. So every video needs a new place, a new camera idea and its own script. Never the same scene with other words. A skipped slot is better than a filler.
**Hook:** the swipe decision falls in the first 1 to 2 seconds. Something must visibly move or go wrong before 1.0 s, not at 1.9 s as in 002.

## Best template now: studio/003_santa_sleigh (vehicle, first person, one runaway number)
Learned from the top train video on TikTok (24.6K likes, stills): one simple growth rule said early ("doubles every ..."), one passenger whose face shows the danger, a joke object that suffers, strong motion blur, a new look every 3 to 5 s. Built that way:
- Two layers per frame: world (canvas zoom blur towards the vanishing point) and vehicle in front of it, sharp. That is what makes it look fast. About 0.9 s per frame, the 36 s video renders in 8 minutes with two processes.
- The backdrop is a ray traced planet in one shader: from street level to orbit without a cut (height in km is one number), with clouds, town lights, aurora, moon, stars.
- Transparent additive meshes in the vehicle layer must write a sensible alpha, otherwise the sky behind them turns black.
- Text sits in the sky at y 660 (nothing important there), below the counter; when a face fills the sky, move it to y 1410.
- Passenger with big eyes, brows and mouth driven by one "fear" value. Reuse the idea with a new character, not the elf.
- To change a few seconds, render only those frames and splice them in the compose step.

## Second new template: studio/004_revolving_door (spinning machine, one room, one passenger)
- The place is rendered once as two 7680 px panoramas (calm, storm) and then only sampled in a shader, with 30 samples across the real turn per frame. That gives true motion blur and room for lots of detail. The machine and the passenger are a sharp layer in front.
- Limit: no parallax, so use it only when the camera turns on the spot.
- Comedy arc: he thinks it is funny, loses one thing after another (coffee, hat, papers, floor), sudden silence, dry last line that pays off something visible (the pharmacy sign).
- Captions on the lower body (y 1425), never on white cloth.

## Third new template: studio/005_shrinking_cat (one shrinking viewer, four worlds, real fur)
- Four stages, each its own scene in its own unit (100, 10, 1, 0.1 mm), so precision is never a problem. Hard cuts hide the change.
- fur(): 24 shells over any mesh, with a colour and length function. Made the cat, paw and white cuffs. Knitted mittens solve the bad hands problem.
- Depth blur at half size plus bloom and film grade in one file. ap is the blur strength: .010 to .013 is right, .030 only for a face in front of a room.
- Render about 2.5 to 10 s per frame, 55 minutes in total with two processes (film.py r 0 252 s0.mp4, 252 459 s1.mp4, 459 813 s2.mp4, 813 1020 s3.mp4), then film_ov.py for the text layer.
- The cat is grey on purpose, an orange one with big eyes looks like a known film cat.

## Fourth new template: studio/006_snowball (huge outdoor world, one growing object, two layers)
- One real sized alpine world in metres (600 m mountain, lake, village, 5,000 trees, ski lift) with ONE shared light shader. Terrain light is baked once at load, the shadow of the ball is calculated exactly in the shader, so the eclipse comes for free.
- Foreground (rail, snowman, mittens) is its own small scene with its own camera, drawn on top. Good for a passenger with a face right in front of a giant world.
- Hook idea: show the final disaster first, then "30 seconds ago" and jump back to the harmless start.
- Payoff idea: a small object lost at the start (the glove) comes back at the end.
- One text file for both languages (overlay.js looks at the page name). compose.sh builds both films.
- A soft dark haze behind the text keeps white type readable on snow.
- Pitfalls: a moving object may not pass through the camera (check single frames around every hit), InstancedMesh with the same geometry must clone it, and after an action the camera has to follow the object, not stare at the rail.
- Render: about 60 minutes for 35 s with two processes. To repair a part, render only those frames and splice them.

## Fifth new template: studio/007_every_blink (one locked view, 16 looks, eyelid blink as the cut)
- One camera, one spot, and every blink is a hard cut to a new time. The eyelids are drawn in the last pass (uniform ld), text stays on top. A new colour world every 1 to 3 s without any camera trick.
- dog(k, old): own furry dog in three ages (puppy, grown, grey), pose() moves head, ears, lids, tongue, tail. Reuse the technique, not the dog in every video.
- LK is one line per look: sky, sun, key light, fog, clouds, stars. mk holds one small landscape per look, built only when needed.
- Emotional arc: cute, funny, sad, empty (nobody speaks at blink 7), huge, back to the puppy. The red collar connects all scenes.
- No fast flashing back through the scenes: rapid bright and dark changes can be dangerous for some viewers.
- Render about 4 s per frame, 49 minutes for 39 s with two processes. Start compose.sh with setsid, otherwise a tool timeout kills it.
- Plane geometry turned into terrain needs the right winding, otherwise the ground is black.

## Topic check results for the next days (YouTube Shorts, 2026-12-24)
Hot right now and still few good ones: swing that keeps speeding up (43K views in 2 days), playground merry-go-round (41K in 1 day). Both are fresh, so do not copy them, but toys and small machines clearly work. Full: elevator, snow, friction, lights out, clouds, gravity, frozen or transparent ocean, snow globe, bath drain. Not checked: airport walkway, car wash, office chair, treadmill, washing machine, cable car, escalator, shopping trolley, lawn mower.
Prefer ONE runaway machine per day at most. Mix with other formats, so that the channel does not repeat itself.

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
- One counter that runs through the whole video. 
- Quiet serif type and one short sentence at a time.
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
LOOK FOR ALL VIDEOS (owner's final decision, 2026-12-24 03:51: the look of the first version of 002, with our own new sentences):
- Type as in studio/002_gravity_off/overlay.js, functions txt and hud: Crimson Text regular for the opening question (centre, 78 px) and the big counter (108 px), Crimson Text italic for the spoken lines (65 px, y 1262), Poppins Medium small caps for the two small counter lines. White, soft dark shadow, no outlines, no yellow words.
- Counter at the upper left: label, big number, third line with a changing fact.
- No switch, no pill, no ticks, no flying words (he tried that version and turned it down).
- The sentences must be our own. He insisted that no text is stolen: never take over or rephrase lines, titles or counter labels from other creators.
- Render tip: draw the 3D clean and put the text on a separate transparent layer (example in studio/002_gravity_off/film_ov.py), then text changes take 4 minutes and not 15.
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
9. Captions: see LOOK FOR ALL VIDEOS.
Warning: the same creator used the same recipe for a black hole one day later and got 86 likes. The recipe helps, the topic and luck decide too. Prefer everyday places over plain space.

## DROPPED, topic is full of copies: "What if your elevator never stopped going UP?" (keep only the physics notes)
First person in a lift. Frame 1: hand hits the button, the panel sparks, the floor number is already racing. Counter: FLOOR, below it height and outside temperature. Second voice: the polite lift announcer, who stays calm while everything goes wrong.
Glass lift so the stages show: city, clouds, higher than Everest, passenger jet passing, black sky, stars, curved Earth. One floor = 3 m; check every number before use (Everest, cruising height, about 19 km where water boils at body temperature, 100 km edge of space, space station height).
Twist: at the height of the space station you do NOT float, gravity there is still almost 90%. Stations float because they fall around Earth. Then the doors open. Loop: announcer says "Going down" and it cuts to frame 1.
Change it only if a better idea comes up. Build it to look much better than 001: detailed lift interior, reflections, real light, good hands. Check the hands closely in stills, bad hands ruin it.

## German picture of 008 (26 Dec, 17:00 run)
- The German film got its own picture: index.html?v=de (Q='?v=de' python3 film.py r 0 345 d0.mp4, and 345 690 d1.mp4 at the same time, 12 minutes). Late sun, the head turns to the laughing friend in the first second, other camera places in most shots, the loop is first seen from the ground. No mirrored pictures.
- Leaves right in front of the camera looked like green boards. Trees near the track are left out in the German version.
- The English sound had one peak above 0 dB, now limited. Check the peak of every file (ebur128=peak=true), it should be under -1.

## Sixth new template: studio/009_land_the_plane (two friends, 31 shots in 44 s, inside and outside)
- Same people as 008. New and reusable: cockpit and cabin, airliner, small plane, runway, village, tower room, cow, puffy clouds, flip-flops.
- One list TM holds the shot times, shoot() has one line per shot, sit / stand / limp are ready poses.
- index.html?v=de gives the German picture: mirrored camera positions and pinker light, own render. About 25 minutes per language with two processes (render.sh does both), then compose.sh.
- st.json holds the start time of every spoken line for both voices, text.py the text times. Find pauses in the voice file before setting text times.
- Do not run voice check and render in one foreground call, that times out.

## Seventh new template: studio/010_ski_lift (winter mountain, chairlift, two friends, day and night, fire)
- head.js (engine and people from 009) + body.js (this film) are joined: cat head.js body.js > scene.js.
- New and reusable: ski slope with village, 1,700 low poly snow firs, chairlift with pylons, snow groomer with driver, fire(), falling snow, frost() on faces, tongue between two points, phone, banknote (invented, never real money), fondue pot.
- TM holds the shot times, shoot() has one block per shot. cs() is a camera relative to the chair. index.html?v=de gives the German picture: mirrored camera positions, pink evening, violet night.
- Two people next to each other in portrait format: put them 0.76 m apart and the camera 2.6 to 3 m away, otherwise the faces are cut off.
- In first person shots hide the own body (noTorso), otherwise the collar fills half of the picture.
- Render: about 33 minutes per language with two processes (render.sh does both), then compose.sh.
- Not in the folder: three.module.js and the fonts capr.ttf, capi.ttf, lab.ttf (copy them from studio/007_every_blink), models are read from ../setup.
- German voice: "Pistenraupe" only came out right as "Pisten-Raupe". Always run chk.py.

## Eighth new template: studio/011_zoo_closed (zoo at dusk, night and day, lion, penguins, two friends)
- Same way as 010: head.js + body.js = scene.js, index.html?v=de is the German picture (mirrored cameras, violet night).
- New and reusable: LN / lion() with walk, gallop, roar, yawn, lick, sleep; penguins, giraffe, gate with chain and padlock, cage with door and picture signs, park path with lamps, brick wall, ice cream that always stays upright, visitors with phones.
- Signs are pictures without words, so they work in both languages.
- German voice: "Pinguine" came out unclear in "Sogar die Pinguine", but fine in "Selbst die Pinguine".
- Why this topic: 010 DE (closed place, two friends, night, twist at the end) got 7 shares and 1,593 views, so 011 keeps that shape with a new place and an animal.

## Ninth new template: studio/012_missed_ship (harbour, two cruise ships, sea, flamingo float, dolphin, two friends)
- Same way as 011: head.js + body.js = scene.js, index.html?v=de is the German picture (mirrored, softer light, pink evening).
- New and reusable: ship(colour, picture, lit) with decks, passengers, funnel and slide; sea shader with wakes WK and splash rings RG; pier and coloured hill town; ride() puts both friends on the float (fw = direction they look); dolph(); deck set; seven islands with numbered flags; captain; ticket; gulls.
- The last picture (both in front of a leaving ship) is the same as the first one, so the film loops.
- "You do two" sounds like "you do too", say "about two". German "das" in capitals is read badly, keep it small in the voice text.
- Render: about 20 minutes per language with two processes, then compose.sh.

## Tenth new template: studio/014_thin_ice (frozen lake, cracks, holes, mirror ice, under water, seal, snowman)
- Same way as 012: head.js + body.js = scene.js, index.html?v=de is the German picture (mirrored, pink evening, blue ice).
- New and reusable: ice shader with a crack map that grows from a point (cA, cB, cR), up to three holes in the ice with a thick edge (hole()), a real mirror image (half size second render), snow island (sP), underwater look (uw, DEEP), splash(), steam(), chips(), seal(), snowman, campfire, warning sign as a picture, jumpPose() with squash.
- lie() is the pose flat on the belly. Standing people have their face at about 2.2 m, so the camera must look at y 1.6 to 2.0, otherwise the heads are cut off.
- Why this topic: 010 DE (winter, danger, two friends) is our best one, so 014 takes winter and danger again with a new place, and a real tip people can send to a friend.
- Render: about 2 s per frame and process.

## Eleventh new template: studio/013_ghost_train (ghost train tunnel, cart, mummy, vampire, witch, skeleton, facade at night, two friends)
- Same way as 014: head.js + body.js = scene.js, index.html?v=de is the German picture (mirrored, violet night, green rim light).
- New and reusable: 66 m tunnel with painted glowing walls, arches with bulbs, pumpkins, graves, cobwebs, floor fog; cart with a face; skel() on a rope, vamp() with his head on a spring, wit() with kettle, mum() with lids that open and blink; facade with ghost, chasing bulbs and swing doors, Ferris wheel, film crew of 1976, souvenir photo that is a real second render (photo()).
- The mummy is likeable and could come back as a third friend.
- ar2(q, inner, outer) sets arms by the neighbour, so nobody hits the other one's face. sw(a, b) swaps left and right arm for the mirrored picture. body() now stands straight by default, sitL is for sitting.
- Light on faces: strong coloured point lights close to people turn skin orange or green. Keep them under about 5 near faces. A torch (SpotLight) needs only 6 to 13.
- voice_de.py now makes up to ten tries per line and keeps the first one a speech recogniser understands. This saves a lot of rewording.
- Objects hanging in the way of the camera (bats, webs) are hidden by distance.
- Render: about 15 minutes per language with two processes, all of it in about 75 minutes of work.

## Format
- 1080x1920, 30 fps, 25 to 40 s, real 3D (three.js), the voice named above, music plus sound design.
- One insane "what if" sentence in second person as the hook, danger within 3 s, then steady escalation.
- A new picture every 2 to 4 s, a running HUD with real numbers (time, speed, distance), one funny detail, a moment of near silence, an ending that loops into the first line.
- Captions as in LOOK FOR ALL VIDEOS. Keep the lowest 400 px and the right 120 px free of anything important.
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
- Caption: one short hook question, "(AI voice)", exactly 5 hashtags (TikTok limit). English.
- The posting action has a switch is_ai_generated (TikTok's label for AI made content). Its description says to set it when AI made the video or its sound. Used since 007.
- YouTube Shorts: ONLY the 17:00 video, the same file, connector youtube, action upload_video, public, made_for_kids false. Title is the hook, under 70 characters. Description short, with "AI voice, animated" and 3 hashtags including #shorts.
- The repo is public: no email addresses, account ids or other private data in it.
- Before posting: read LOG.md and Windsor's action history. One video per slot (12:00, 17:00, 20:00), never the same video twice, and never repeat a post whose result is unclear.
- After posting: add a line to LOG.md and push.

## Slots and the queue
- Each slot has its own run. Write the slot into every LOG.md line (for example "2026-12-24 17:00").
- QUEUE.md lists finished videos that wait for a slot. If a video waits for your slot, check it and post it instead of building a new one, then mark it as posted. With time left, use it to build ahead for the next empty slot.
- Runs can overlap. Always git pull --rebase before committing, and take a topic by writing it into QUEUE.md as "in work" and pushing BEFORE building.
- Keep each video file under 40 MB, the repo grows by three files a day.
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

## CAPTIONS: do not repeat the same skeleton (26 Dec)
Captions 002 to 007 mostly had the same build: short sentence, short sentence, "First ... Then ... And then", 😳, question. That reads like a machine. Rules:
- Write one normal sentence that joins situation and joke ("and", "because"), then one concrete detail, then one question people can answer.
- Read the last two captions first and use a different opening and order.
- No chains of three or more tiny sentences, no "Good news:" style colon reveals, no dashes.
- A true fact needs its limits in the same sentence (example: SMALL plane). Never add a fact that is not in the facts list.
- In the spoken lines short sentences stay: they have to fit the shots.
