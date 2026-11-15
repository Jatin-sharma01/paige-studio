# Chapter 3, "The $700 Billion Panic": shot notes

The shots go straight after shot 207 (`"until": "already in free fall"`). They cover the words from "At 1:45 on Monday morning" to "...set the tone for the coming decade." Chapter 4 starts at "By October 2008", and that is where the shots stop. Shots file: `scratch/next_chapter_shots.json`. It holds 73 shots, plus 20 new named sets under `sets`. The Oval Office shot reuses the existing `oval` set. I wrote these by following rules/SCENE_WRITING.md, and only shots 1 to 33 of beats.json were used as the model.

## Story scenes (place, date, cast, first words)

1. Lehman Brothers, New York, at night, 15 Sep 2008. No cast. Set `lehman_night`. First words: "At 1:45 on Monday morning"
2. The New York Fed on Liberty Street, the weekend before Lehman failed. Cast: Paulson (left), plus the Barclays, Bank of America and third Wall Street chiefs seated on the right. Set `nyfed_room`. First words: "Over the preceding weekend" (map and photo first, then the room at "He insisted")
3. Britain: Darling makes the call. Cast: Darling. Sets `london` (establishing exterior), then `darling_office`. First words: "Across the Atlantic"
4. The frozen system (map), then the Reserve Primary Fund, 16 Sep 2008 (studio). First words: "The collapse froze"
5. The run on money funds. Cast: a crowd of nervous investors. Set `fund_run` (gag). First words: "In forty-eight hours"
6. AIG, Tuesday night, 16 Sep 2008 (map, photo, studio). First words: "By Tuesday night"
7. Bernanke: his portrait, then a 1930s bank run (set `depression_street`, gag). First words: "Federal Reserve Chairman Ben Bernanke"
8. Pelosi's office in the Capitol, evening of 18 Sep 2008. Cast: Pelosi (left), two congressional leaders seated in the middle, Paulson and Bernanke on the right. Sets `capitol_evening`, then `pelosi_office`. First words: "On Thursday evening"
9. Capitol Hill phones, 50 to 1 against. Set `hill_office`. First words: "When the details leaked"
10. Working Americans at home, and executives with bonuses. Sets `kitchen` and `exec_vault` (gag). First words: "Working Americans who paid"
11. The House Republican conference. Cast: Pence (left), Hensarling (right), and members. Set `gop_conference`. First words: "Inside the House Republican conference"
12. Paulson kneels to Pelosi, days before the vote. Cast: Pelosi (left), Paulson (centre right), and the same two leaders (right). Set `leaders_meeting`. First words: "Desperate to hold"
13. The House vote, 29 Sep 2008. Sets `capitol_day`, then `house_floor`, with Democrats on the left and Republicans on the right. First words: "On Monday, September 29"
14. The New York trading floor, 29 Sep 2008. Cast: three traders. Set `nyse_floor`. First words: "On the trading floor"
15. The second package. Cast: Pelosi and the two leaders. Set `hill_office`, then studio. First words: "Terrified by the market crash"
16. The Senate vote, 1 Oct 2008. Cast: Obama (left), Biden (middle), McCain (right), and senators. Set `senate`. First words: "On October 1, 2008"
17. The House passes the bill, 3 Oct 2008, and Bush signs it. Sets `house_floor` and `oval`. First words: "Two days later"
18. Main Street's fury. Sets `main_street`, `foreclosure_street` and `wall_street_day` (the blank check, gag). First words: "The immediate financial collapse"

## Template counts (73 shots)

| Template | Count |
|---|---|
| scene | 38 |
| studio | 24 |
| card photo | 4 (Lehman HQ, New York Fed facade, AIG HQ, Bernanke portrait) |
| map | 3 |
| explain | 3 (money-fund flow, two House vote seat charts) |
| chapter | 1 |
| blue fact card | **0** |

- Studio shots never run more than 3 in a row.
- Every shot is under 12 s; the longest is 10.9 s.
- Every `from` and `@anchor` was checked against `voice.paced.clean.words.json` with the compiler's own matching: 0 misses.
- Every document exhibit carries a real heading: "Section 8", "Emergency Economic Stabilization Act" and "Lehman commercial paper".
- No picture is used twice, and none of these pictures is already in beats.json.

## Looks that are missing

Each person below is played by a generic cast-pack suit, with a name label. Every person keeps that one look all chapter.

| Person | Stand-in look |
|---|---|
| Henry Paulson | `pack:central_banker` |
| Ben Bernanke | `pack:regulator` |
| Nancy Pelosi | `pack:cabinet_minister` |
| Alistair Darling | `pack:columnist` |
| Mike Pence | `pack:vice_president` (light skin) |
| Jeb Hensarling | `pack:governor` (light skin) |
| John McCain | `pack:ambassador` (light skin) |
| Joe Biden | `pack:senator` (light skin) |
| George W. Bush | `pack:head_of_state_modern` (light skin) |

The sheet's `standins` library could give each of them a real likeness. Please add entries for them, Paulson, Bernanke and Pelosi first, since they appear most.

## Pictures wanted

- An Atlantic or Europe map terrain. With it, "Across the Atlantic" could be a map with a route from New York to London. For now it is the `parliament_square` exterior.
- Icons for "wooden arrows used by children" and "Puerto Rican rum producers". Only the auto-racing car exists, so the other two are pills.
- An icon or picture for "commercial paper", if one exists. For now it is a paper document exhibit.

## To verify / risks

- **[VERIFY] where Bush signed TARP.** The script does not say. The sheet uses the existing `oval` set, because White House photo records place the 3 Oct 2008 signing in the Oval Office. Please confirm this before keeping it.
- **Where Paulson took Darling's call.** The script does not say. The sheet keeps him in the New York Fed room.
- **The room where Paulson kneels.** The script does not name the room for "Desperate to hold the coalition together", so `leaders_meeting` is a neutral room on purpose.
- **Fields this sheet has not used before:**
  - named rooms and exteriors (trading_floor, cabinet_room, legislature_chamber and others)
  - map `chips`, `markers` and `flows`
  - `explain` (flow, and charts with `seats`)
  - studio `tv`
  - actor `actions` (phone_call, kneel, vote_cast, sign_document, walk_out, stare_at_screen)
  - cast-pack looks with `skin` and `variant`

  All of these are in ENGINE_MENU.md and the showcase, but none was compiled here. Run `npm run beats` and `npm run check` once the audio work is done.
- **The 777.68 count.** It is a decimal value; check that the counter shows ".68".
- **The calls chart.** "Fifty to one against" is drawn as bars of 50 and 1, with the script's words as a pill.

## Lines with no strong picture (Paige in the studio)

- "It was the largest bankruptcy filing in American history"
- "Two-thirds of Bush's own party rejected his plan"
- "The immediate financial collapse was averted"
- "That resentment set the tone for the coming decade"

Each of these is a single word exhibit.
