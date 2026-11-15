# Chapter 1 rewrite, "Money poured" to the end of Chapter 1 (old shots 34 to 121)

File: `scratch/ch1_rewrite_shots.json` (68 shots plus 21 new named sets). It replaces old shots 34 to 121 (88 shots). The next shot, the Chapter 2 card, still starts at "By August 2008". Nothing else was edited.

## Story scenes (place, date, cast, first words)

| # | Story scene | Set | Cast (look, side) | First words |
|---|---|---|---|---|
| 1 | Obama HQ, Chicago, Jan 2008 | `hq_jan` | Plouffe (`staffer`, centre), aides (`pack:aide_with_folder` left, `pack:civil_servant` right) | "Money poured" |
| 2 | A big donor's room (picture of a figure of speech) | `donor_room` | big donor (`pack:tycoon_old_money`, left, three-quarter) | "That broke the" |
| 3 | Outdoor stadium rally, early 2008 | `stadium` | Obama (centre), crowd | "The crowds" |
| 4 | A living room, Mar 2008 | `livingroom` | voters (`voter` left, `voter_f` centre-left) on the sofa | "ABC News broadcast" / "Now millions of" |
| 5 | Trinity United Church of Christ (the membership years: 20 years, 1992 wedding, daughters) | `trinity` | Obama (left), Michelle (`pack:first_lady_or_spouse`, centre-left), Wright (`pack:vice_president`, right, at the pulpit), daughters (`pack:child` x2) | "Obama had belonged" |
| 6 | Trinity, the broadcast sermon clips | `trinity` | Wright (right, pulpit), congregation (backs to camera, left) | "In the broadcast" |
| 7 | Obama HQ, Chicago, after the tapes | `hq_march` | same three as scene 1, same sides | "Inside campaign headquarters" |
| 8 | "A direct hit to the ship" (figure of speech) | `ship_gag` | none | "David Plouffe called" |
| 9 | Advisers urge Obama (place not given by the script) | `advisers_room` | Obama (right), same two aides (left) | "Advisers urged Obama" |
| 10 | Sheraton Society Hill hotel, Philadelphia, night | map, then `hotel` | Obama (seated) | "He checked into" |
| 11 | National Constitution Center, 18 Mar 2008 | photo, then `ncc_speech` | Obama alone at the lectern, flags either side | "On the morning" |
| 12 | Pictures of what the speech described: outspoken relative (gag), factory workers, a working-class family | `diner_gag`, `factory`, `kitchen` | generic looks; the factory workers are the parents at the kitchen table | "But he refused" / "He pointed out" / "When those families" |
| 13 | National Press Club, Washington, 28 Apr 2008 | map, then `press_club` | Wright (left, lectern), reporter + cameraman (right) | "Yet weeks later" |
| 14 | Emergency press conference, North Carolina, next morning | map, then `nc_press` | Obama (left, lectern), reporter + photographer (right) | "The performance forced" |
| 15 | Private fundraiser, San Francisco | map, then `fundraiser` | Obama (right), attendee (`pack:investor`, centre), Mayhill Fowler (`pack:retiree` female, left) | "At a private" |
| 16 | McCain on the campaign trail | `trail` | McCain (`pack:senator`, left), small crowd (right) | "John McCain attacked" |
| 17 | Debate, National Constitution Center, 16 Apr 2008 | `debate` | Obama (left lectern), Clinton (`pack:cabinet_minister`, right lectern), Gibson (`pack:columnist`) and Stephanopoulos (`pack:banker`) seated at the desk, backs to camera | "On April 16" |
| 18 | Invesco Field at Mile High, Denver, 28 Aug 2008 | `invesco`, photo, `invesco_stage` | crowd; Obama at the lectern between the columns | "On August 28" |
| 19 | The coming financial panic (figure of speech, no place named) | `panic_gag` | none | "But as the" |

Studio, map and explain shots sit between these. No studio guest is used.

## Template counts (old 34 to 121 vs new)

| Template | Old (88 shots) | New (68 shots) |
|---|---|---|
| scene | 13 | 38 |
| map | 9 | 6 |
| card fact (blue) | 25 | 0 |
| card photo | 0 | 2 |
| studio document | 21 | 0 |
| studio word | 9 | 7 |
| studio count | 6 | 4 |
| studio prop | 2 | 5 |
| studio icons | 2 | 1 |
| studio compare | 1 | 0 |
| studio image | 0 | 2 |
| studio tv | 0 | 1 |
| studio diagram | 0 | 1 |
| explain versus | 0 | 1 |

Studio total 21; never more than 2 studio shots in a row.

## Checks run

- Every `from` and `@anchor` was found in order within its shot in all three word files (`voice.clean`, `voice.paced.clean`, which `beats.json` now points to, and `voice.nopause.clean`). Two anchors were changed so they work in all three: shot 38 starts at "The crowds" (the paced file says "crowds crowds"), and the "$50" pill sits at "@twenty-five+0.7" (the paced file says "fifty dollars", the clean file "$50").
- In-memory compile (shots 1 to 33, these 68, then the rest of the current `beats.json`), using `compileBeats`, with no files written: 0 errors in this range. No label overlap or off-frame warnings. The longest gap with nothing new inside a shot in this range is 5.0 s (the Invesco photo card). The sheet-wide "7.9 s with nothing new" warning comes from outside this range. `npm run beats` and `npm run check` were not run, as asked.
- With `voice.nopause` timing, "He had baptized" is 2.4 s long; with the other files it is 2.7 s.

## Missing looks (stand-ins used, each with a name label, one look and one side per scene)

- **Jeremiah Wright**: `pack:vice_president` (grey hair, dark skin, suit). The script says he wore colourful robes at the pulpit, but there is no robed modern look yet, so the label "colorful robes" carries it for now. Wanted: a Wright look in robes for Trinity, and the same face in a suit for the Press Club.
- **Michelle Obama**: `pack:first_lady_or_spouse`.
- **The Obama daughters**: `pack:child` (brown skin, occurrence 1 and 2).
- **Mayhill Fowler**: `pack:retiree`, female, light skin.
- **Hillary Clinton**: `pack:cabinet_minister`, light skin (debate only; the reaction shot uses her photo).
- **John McCain**: `pack:senator`, light skin. Video 13 has no McCain look anywhere yet, and his portrait is already used in shot 123.
- **Charles Gibson**: `pack:columnist`. **George Stephanopoulos**: `pack:banker`.
- **David Plouffe**: kept as `staffer`, as in shot 21.

## Pictures

Used (all exist, none used anywhere else in the sheet):
- `assets/fit/national_constitution_center_obama_speech_1920.jpg`: the building's front, for the photo card on the morning of the speech.
- `assets/fit/obama_denver_invesco_field_2008_1920.jpg`: Invesco Field, 28 Aug 2008.
- `assets/fit/obama_2008_campaign_portrait_1920.jpg`: Senate portrait, for "For four years".
- `assets/fit/hillary_clinton_2008_campaign_1920.jpg`: Clinton campaigning, 1 Feb 2008.

Not used: `obama_press_conference_cuts_wright_2008.jpg` is the wrong event (MISTAKES.md, 9 Nov).

Wanted (none exist):
- Trinity United Church of Christ, exterior or sanctuary.
- The 18 Mar 2008 speech itself (Obama at the lectern with flags).
- The 16 Apr 2008 ABC debate stage.
- The National Press Club appearance (28 Apr 2008).
- Any McCain picture from April 2008. The one in assets is from 15 Sep 2008, too late for this line.

## Lines where nothing better could be shown

- "That broke the traditional grip big donors held": a figure of speech, drawn as money leaving a donor's grip (the idea from the owner's review of the old shot 37). Marked `gag`.
- "a direct hit to the ship": Plouffe's figure of speech, drawn as a ship at sea and marked `gag`.
- "comparing him to an outspoken family member": a diner scene with a shouting relative, marked `gag`.
- "then, in March 2008, that message ran straight into a videotape": the studio `tv` exhibit has no footage file, so the screen is blank under the caption "a videotape".
- "the political debate was about to get swallowed by a financial panic": a stormy financial district with falling paper, marked `gag`. No place is named.
- "He checked into the Sheraton ... worked on the draft": the hotel room is generic. The script gives no details of the room.

## Care with quotations and claims

- Wright's HIV and September 11 lines are the script's indirect wording, shown only in Wright's own speech bubble with no quotation marks. Each has a `note` saying it is never presented as fact. "God damn America..." is in quotation marks in Wright's bubble, split into three parts that follow the words.
- Obama's "bitter ... cling" quotation is shown word for word in his speech bubble across two shots and five parts. The opening and closing curly quotes match the script.
- "elitist", "out of touch", "political posturing" and "imperial" have no quotation marks, because the script does not quote them. "guns or religion" keeps its quotation marks, as in the script.

## For the owner: possible script order problem [VERIFY]

The script puts "Days later, another comment surfaced" (the San Francisco "bitter" remark) after the 28 and 29 April Wright events. But it also says the tape leaked two weeks before the Pennsylvania primary, and the debate where Gibson asked about it was on 16 April. Both put the remark before late April, so "Days later" looks out of order. No dates were put on screen for those shots. The wording was not changed.
