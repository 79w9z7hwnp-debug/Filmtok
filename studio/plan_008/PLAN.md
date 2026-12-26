# DROPPED BY THE OWNER ON 26 DEC 2026. DO NOT BUILD, DO NOT POST.

# Plan for the next dog video: "Don't let him sniff" (not built yet, free to take)
Checked for copies twice on YouTube (25 Dec 2026, about 23:35): none found with a dog whose sniffing jumps back in time. "Every step goes back" exists, so never use "every step" in the title. Search once more before building.

## Why this one
Order to the viewer, first person, leash in the hand, dog in every shot, a number that jumps, a moment every owner knows, and a true ending with feeling. The last line turns the hook around.
Suggestion: use the puppy with the red collar from 007 again, he did best. A character who returns gives people a reason to follow (see "Muss ja." below). New places, so it does not look like 007.

## Script (pictures; exact times in st.json)
| Time | Picture | English | German |
|---|---|---|---|
| 0.0 | His face huge, nose goes down to a lamp post, your hand pulls the leash | Don't let him sniff. | Lass ihn nicht schnüffeln. |
| 1.2 | Jump: the lamp post is a wooden fence, medieval village. Counter 1,000 | Too late. A thousand years back. | Zu spät. Tausend Jahre zurück. |
| 3.5 | He looks at you, tail wags, sniffs again. 2,000. Roman road, soldiers stare at the leash | Every sniff, another thousand. | Jedes Schnüffeln: nochmal tausend. |
| 6.0 | 5,000. Big standing stones. He lifts his leg at one (cut away in time) | Five thousand. Please, not that stone. | Fünftausend. Bitte nicht an den Stein. |
| 9.0 | Fast: 8,000, 11,000, forest, open cold land, wind | He won't stop. | Er hört nicht auf. |
| 11.5 | 14,000. Night, near silence for 0.4 s, a fire, a man and a woman. He pulls to them | Fourteen thousand. | Vierzehntausend. |
| 13.5 | Next to them sits another dog. The two dogs sniff each other | And they already have one. | Und die haben auch schon einen. |
| 16.0 | The fire, all of them together, text small: "Bonn-Oberkassel, Germany" | They were buried together. That grave is real. | Man hat sie zusammen begraben. Dieses Grab ist echt. |
| 20.0 | Back at the lamp post. He looks up at you | So let him sniff. | Also lass ihn schnüffeln. |

Loop: the last picture is the first one.
Caption question: How long does yours sniff at one lamp post? / Wie lange schnüffelt deiner an einer Laterne?

## Facts
- Grave of Bonn-Oberkassel, found 1914: a man, a woman and a dog, about 14,000 years old. A study of 2018 (Janssens and others, Journal of Archaeological Science) reports teeth of a second dog. The young dog was very ill as a puppy and probably only lived on because people cared for him. Say "probably" if this is used. National Geographic, Leiden University, UCL.
- Older proof of dogs exists (about 15,800 years, Turkey), so never say "the first dog".
- 14,000 years ago is the late Ice Age, already in a warmer phase in the Rhineland. No glacier in the picture there.
- "Dogs smell time" is an idea of the researcher Alexandra Horowitz and has not been tested scientifically (NPR). Do not state it as a fact.
- Places are not one spot: village, Romans, standing stones and Rhineland are freely combined. Soldiers' reaction is invented.

## Measured with the real voices (25 Dec, 23:50)
voice.py and voice_de.py in this folder speak the final lines, start times for both languages are in st.json. Spoken part ends at 19.9 s (English) and 20.1 s (German). So the film can be about 20.5 s long with the loop, half of 007. All lines fit into the same cuts in both languages. Small wording changes against the table above, the scripts are the newer version. Run with the older sherpa-onnx (<1.13) for English and the 2.x one for German, as in 007.
Speech recogniser heard every line correctly in both languages. "Das Grab" at the start of a sentence sounded like "das gab", so it now says "Dieses Grab".

## Real own German version (26 Dec, about 00:05)
Same rule, same length, same start times, but its own film, not the English picture with other text.
| Time | English film | German film |
|---|---|---|
| 0.0 | his face huge at a lamp post, city, day | seen down the leash: your hand with a glove, he drags you through a snowy half-timbered street at dusk, his face turns to the camera at 0.6 s |
| 1.3 | medieval village | medieval market, chickens run away |
| 3.6 | Roman road, soldiers | Roman border tower in a German forest, one guard on top |
| 5.9 | standing stones from the side | same stones, camera low between his legs, he aims at you by mistake |
| 9.2 | fast: forest, cold land | fast: the river without a city, then snow wind |
| 11.3 to 18 | fire, two people, their dog | same moment (it is the heart of the film), but seen from behind the other dog, moonlight instead of fire light at first |
| 15.9 | "That grave is real." Text: Bonn-Oberkassel, Germany | "In Bonn. Das ist echt." Text: Bonn-Oberkassel, 1914 gefunden |
| 19.0 | back at the lamp post | back in the snowy street |
Own cover too. Post it at another time than the English one if the owner agrees.
voice_de.py now says "In Bonn. Das ist echt.", the speech recogniser heard it correctly.
Extra fact that fits our puppy: the dog in the grave was only about 7 months old (Wikipedia, Bonn-Oberkassel dog). Good for the caption or a pinned comment: "Der Hund im Grab war erst etwa 7 Monate alt."
Copy check again 26 Dec: dogs that rewind 10 seconds or 8 years exist (1.1K to 1.2K views), no sniffing one found.

Test for comments (26 Dec): last text on the picture for 1.2 s and in the caption: "A: weiter schnüffeln / B: nach Hause?" (English "A: let him sniff / B: go home?"). The loop stays. The next dog video must begin with the answer that won. Reason in GUIDE.md, "THE VIEWER DECIDES".

## Faster opening (26 Dec, about 01:10, replaces the first three rows of the table in both versions, voice times stay)
| Time | Shot |
|---|---|
| 0.0 | face huge, looks at you |
| 0.6 | very close: the nose dives down and touches the post, leash tight in your hand |
| 1.3 | JUMP 1,000: wide, whole street is medieval, he is small in it, still sniffing |
| 2.4 | low, from the ground: chickens or a pig run past his ears, he looks after them |
| 3.6 | JUMP 2,000: the Roman boots right in front of his nose |
| 4.7 | camera up along the soldier: he stares at the leash, then at you |
| 5.9 | JUMP 5,000: standing stones, he lifts his leg |
Counter jumps together with the picture. No fade, hard cuts.

## Opening is built as a test (26 Dec, 00:25): studio/plan_008/build
First 6.8 s, seven shots, German test text. scene.js is the one of 007 with new sets (town, village with chickens, Roman soldier, standing stones), the leash and shoot(). Needs three@0.170 and the three fonts from studio/007_every_blink next to it. Set W and H back to 1080 and 1920 for the real film (about 6 s per frame, half size about 2 s).
Checked with 2 pictures per second: never more than 3 neighbours alike, in 007 it was up to 5.
Still to improve: village has sand and water (use grass and a path), houses in the first shot are bare boxes, soldier needs a mouth and feet that touch the ground, the chickens should have wings, text of the counter partly covers the dog's eye at 3.6 s (move it up).

## Whole film is built as a draft (26 Dec, about 00:50): studio/plan_008/build
14 shots, 20.6 s, German text and voice, sound and own music (snd8.py), text layer (t2.py, draft with drawtext). Village, houses, soldier, chickens and glove from the list above are fixed. The Stone Age dog has no collar. The owner has the draft (half resolution), nothing is posted. If he said something about it, that comes first.
Missing for the real film: 1080x1920, English text and voice, own cover, the German opening of its own (table "Real own German version"), text layer in the style of 007, check the faces of the people in full size, 12.0 to 13.6 s is a quiet stretch (let the people turn their heads to the dog).

## Second draft, alive (26 Dec, about 01:10)
The owner called the first draft dead ("Totes Video"). True: the dog sat like a statue in all 14 shots, only the head moved. Now he hops, runs, shakes, chases the chickens, the soldier bends down, the people look up, the other dog jumps too. hop() in scene.js does arc, stretch and squash. mot.py measures picture change per shot: average 7.4 before, 17.4 now. Wait for the owner's word on this draft before rendering in full size or posting.
