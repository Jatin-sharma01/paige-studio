# Writing the shots of a history video (beat sheet)

This is how shots 1 to 33 of Video 13 (`projects/obama_bailout/beats.json`: the intro and the start of Chapter 1) were chosen, written down so any agent can do the same. The owner approved shots 1 to 33 on 15 Nov 2026 as the level to start from and wants it to keep improving. **Shots after 33 in that sheet are not approved** (too many blue cards and empty document exhibits); do not copy them. `rules/SCENE_SELECTION.md` is the thinking behind it; this file is the procedure. Field names and allowed values are in `ENGINE_MENU.md` (grep it, do not read it whole).

The keyword scaffolder (`npm run scaffold`) is a draft for timing only. Never install its output over a hand-written sheet.

## The one idea

Read the passage first, then ask of each line: **what would a viewer see if they were standing there?** Draw that. Only when there is nothing to stand in front of (a figure, a claim, an idea) does Paige explain it in the studio, with one thing on screen that the words name.

## Procedure, one chapter at a time

1. **Read the whole chapter** of the script before writing any shot.
2. **Mark the story scenes.** A story scene is one place at one time with one cast: "the Oval Office, 10 Nov 2016, Trump and Obama". List them in order with the first words of each. Most chapters have 6 to 12.
3. **Give each story scene one set and one cast, once.** Write the set in the sheet's top-level `sets` and reuse it by name. The same people keep the same `look` and the same side of the frame in every shot of that scene. A person who is in the room stays in the picture even when the line does not name them. No extras unless the words name them (aides, guards, voters).
4. **Cut the lines into shots**, 3 to 7 seconds each, never over 12. One shot per thing shown. A line that shows nothing new joins the shot before it; it does not become a second, similar shot.
5. **Choose each shot with the ladder below.**
6. **Anchor everything on spoken words.** `from` is the first 2 to 4 spoken words of the shot, copied from `words.json`. Every label, pin, count and pose uses `"at": "@spoken words"`. Lettering on screen is the script's own words, never new wording.
7. **Read the chapter back as a list** (template, set, who, what appears) and fix what the checks at the bottom catch.

## The ladder: first match wins

| The line... | Shot | Example in Video 13 |
|---|---|---|
| names a place for the first time, or moves to one | `map` with a pin on the place word, `host: true`, date if spoken | 18 (Iowa), 32 (South Carolina) |
| has people doing something in a place | `scene` in that story scene's set, the action on its verb (walk in, sit, hand over, cheer) | 1, 2, 20, 25 |
| is about a real moment we hold a picture of | `card` `kind: photo`, caption from the words | 3, 24 |
| gives one figure | `studio` with a `count` exhibit, value and unit as spoken | 4, 5, 19, 22 |
| gives two or more figures to compare | `studio` with a `chart` or `compare` | 27 |
| names a paper, law, book, poll, tape | `studio` with a `document` exhibit, or the prop in the scene | 29 |
| is a crowd or a mass of people | `scene` with `crowd`, the size as a label | 23 |
| is a spoken picture ("a direct hit to the ship") | a `scene` of that picture, marked `gag: true`, with a `note` that it is a figure of speech | |
| is a quotation by a named person | that person in their scene, speaking, the quoted words as the label | |
| is a claim or idea with nothing to draw | `studio`, Paige with one `word` or `icons` exhibit and a pose change | 31 |
| opens a chapter | `chapter` | 17 |

Last resort only: `card` `kind: fact` (the blue card with white words).

## Limits

- **Blue fact cards: at most 1 in 20 shots, never two within 60 seconds, never for something that can be drawn.** "Wright stood at the pulpit in colorful robes" is a church scene with Wright, not a card. (Shots 34 on used too many; the owner asked for fewer on 15 Nov 2026.)
- **Studio: no more than 3 studio shots in a row.** After three, go back to the story scene, a map or a picture.
- **A studio guest never stands in front of the chalkboard.** A named person belongs in their scene; use `guest` only to introduce someone who has no scene (shot 21).
- **Same set, same cast, same framing twice in a row is one shot**, unless the second has a new action, prop or label on a spoken word.
- **Something changes at least every 3 seconds** inside a shot: an actor's action, a label, a pin, a pose. Each change sits on the word that motivates it.
- **A document exhibit carries a real heading.** "He told" or "Wright" as a heading is not a document; that line is a scene or a quotation.
- **Real people only as themselves.** If a named person has no look yet, use the plain suit with a name label and add the name to the cast list; do not swap in someone else.
- **A spoken line belongs to its speaker.** In `says`, `actor` is the index (from 0) of the person the script says spoke; count it in the `actors` list. Keep the speaker near the middle so a long line fits the frame. (Chapter 3 draft, 15 Nov: both quotations pointed at the wrong person.)
- **Times inside a chart are numbers** (`chart.start: 0.3`), not `@word` anchors.
- **No typed positions.** Labels, pills and stamps carry no `x`/`y`; the engine places them. Two pieces of lettering at once is normal, three is the limit.
- **Cut just before the word.** The thing a shot is about is on screen in the first second; nothing new arrives in the last quarter of a shot.
- **Every date change gets the date spotlight** (`spotlight: {at, to}`), not a plain `date`.
- **No plain box room (`kind: interior`), no sitting without a drawn seat; people stand by default.**
- **A named person is singled out** with `focus` and their name the first time they appear in a scene.
- **A character scene is not required.** If the people in it would be strangers or stand-ins doing nothing, use a map, a picture or a studio explainer instead (owner, 15 Nov 2026).
- **Nothing invented**: no dates, numbers, captions or quotations that the script does not say (CLAUDE.md section 2).

## Check before handing over

1. Every `from` and every `@anchor` is found in `words.json`, in order.
2. Count templates: fact cards 5% or less; no run of 4 studio shots; no two neighbouring shots that would look the same.
3. Each story scene uses one set name and its people do not swap sides or looks.
4. Every place the script moves to has a map or an establishing scene before the action there.
5. `npm run beats -- <project>` and `npm run check -- <project>` give 0 errors. No render.
6. List for the owner: looks that are missing, pictures wanted, and any line where nothing good could be shown.
