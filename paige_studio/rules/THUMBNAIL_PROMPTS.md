# Thumbnail image prompts: the house style (owner, 6 Nov 2026)

## Default for map-and-person thumbnails (owner, 12 Nov 2026)

Use the [approved Petrodollar thumbnail](../../01_ACTIVE_PRODUCTION/The%20Petrodollar%20Secret/final/petrodollar-secret-thumbnail-v4.jpg) as the style reference for future map-and-person covers. The prompt below produces the full composition. The numbered formulas farther down are for individual assets. The font and hex values below are reproduction targets for the generated reference.

```text
Create a finished 1280 × 720 landscape YouTube thumbnail for [VIDEO TITLE]. Use the attached approved thumbnail for composition, colors, typography and lighting. Use the supplied geographic map for [COUNTRY OR REGION, YEAR] and the portrait reference for [PERSON, AGE OR ERA, CLOTHING].

MAP. Fill the canvas edge to edge with a north-up shaded-relief atlas. Place the featured country on the left, its silhouette visible beneath the headline, with enough surrounding coast and neighboring land to recognize the location. Use the supplied boundary as a fixed mask. Match the political geography to the year of the story. Tint the featured country vivid scarlet #ED2015, with deep red #99180F in terrain shadows, while retaining the ridges, valleys and plains underneath. Outline it with a crisp near-black #171411 stroke about 3 px wide at 1280 px. Use leaf green #68A918 for surrounding lowlands, olive #426D16 in shadows, and warm ochre #E6B846 on sunlit high ridges. Use cobalt #0755C3 for water and deep blue #083990 offshore. Shade relief from the upper left. Reserve the sharpest map detail for the featured country. If a country label helps recognition, put “[MAP LABEL]” inside it in white bold sans serif at about 28 px.

PORTRAIT. Put one recognizable, photographic chest-up portrait on the right, occupying roughly 40% of the width. Place the crown close to the top edge, crop the outer shoulder at the right edge, and let the inner shoulder reach toward the lower center. Turn the face slightly left toward the country. Match the person's actual facial proportions, age and period clothing. Use a composed, intent expression with clear, naturally lit eyes. Light the face with a soft warm key from upper left and gentle fill from the front. Add a narrow amber-gold rim #FFB638 along the lit edges of hair, headwear and shoulder. Preserve natural skin color, individual fabric folds, and detail in dark clothing. Keep the rim strongest on the outer contour.

HEADLINE. Upper left, precisely two lines, flush left, each on its own snug opaque black #030303 rectangle with square corners. First line exactly “[SHORT TOP LINE]” in bright yellow #FFE000. Second line exactly “[SHORT SECOND LINE]” in white #FFFFFF. Use Barlow Condensed Black, weight 900, uppercase, zero letter spacing, no outline or shadow. On a 1280 × 720 canvas start near x=22, y=25. Start around 100 px font size and fit each line to its words. Aim for visible capital height of 72–80 px. Use about 12–15 px horizontal and 7–10 px vertical padding, with 4–6 px between bars. Let each bar end just after its last letter. Keep text clear of the eyes and leave the country silhouette visible below it.

OUTPUT. One full-bleed 16:9 image. The country, face and both headline lines must be recognizable at 320 × 180. Include only the supplied copy and optional map label. Omit logos, flags, arrows, timestamps and interface elements.
```

Every picture made for a thumbnail uses one of these three prompt formulas, word for word, with only the bracketed parts changed. Do not invent a new style. The same formulas are built into the Thumbnails tab (`review/server/thumbs.ts`: `promptFor`, `mapPromptFor`), which asks for any missing picture with its prompt ready to copy.

**Where prompts go:** the episode's `final/thumbnail_prompts.md` (`01_ACTIVE_PRODUCTION/NN - Title/final/`), never in the project folder or as a loose file. The thumbnails themselves are built by the owner from the templates on the **Thumbnails** tab in Paige Studio; Claude is not needed to draw them.

## 1. Character (a person, cut out later)

Fixed parts: "Digital painting", chest-up, whole head with space above, 70 percent of frame height, plain flat white background, no text. Change only the person, the expression, the pose and the light.

> Digital painting portrait of [Donald Trump aged 79, same man as the attached portrait, swept-back blond hair, navy suit, white shirt, long red tie], [deep frown, narrowed eyes and pursed lips, looking sideways to the left as if reading bad news], chest-up, three-quarter view facing [left], [cool blue rim light from the left and warm light from the right], realistic face with slightly stylised painterly shading, vivid saturated colours, high contrast, sharp focus, political documentary thumbnail style, subject filling about 70 percent of the frame height, the entire head fully visible with clear empty space above and on both sides, isolated on a plain flat pure white background (#FFFFFF), no shadow on the background, no text, no watermark, 16:9

Attach the library portrait of the same person so the face matches ("same man as the attached portrait").

## 2. Scene (a place or object, full frame)

Fixed parts: "Cinematic oil painting", one strong light source, two colours, the subject in one half and the other half "calm and dark with no detail" (room for the headline), "bold simple shapes that read at very small size", no people, no text.

> Cinematic oil painting of a heavy dark wooden presidential desk at night lit by one warm brass lamp, a gold pen lying on it, and a towering stack of signed paper documents rising from the desk far above the lamp almost to the top of the frame, papers slightly fanned, the Capitol dome small and dark through a tall window behind, deep navy and warm amber colours, the stack in the left half of the frame, the right half calm and dark with no detail, bold simple shapes that read at very small size, sharp focus, no people, no text, no letters, no watermark, 16:9

> Cinematic oil painting, low wide angle from the bottom of the steps: the white marble columns and pediment of the United States Supreme Court building towering against a dark storm sky, one bright shaft of sunlight hitting the columns, wet steps reflecting the light, deep navy and cold white colours with a touch of gold, the building filling the right two thirds of the frame, the left third calm dark sky with no detail, bold simple shapes that read at very small size, sharp focus, no people, no text, no letters, no watermark, 16:9

## 3. Map (a country or region from above)

Fixed parts: everything except the country names and the paint colours. Check coastlines and borders against a real map before upload.

> Hand-painted map of [Saudi Arabia] and the countries and seas around it, seen from directly above, geographically accurate coastlines and borders, [Saudi Arabia] large in the centre of the frame and clearly the subject, [vivid red subject country with a pale raised edge, neighbouring land in warm sand and ochre, deep saturated blue sea with lighter turquoise shallows along the coasts], rich painterly brush texture, soft relief shading on the land, gentle shadow under the subject so it stands above the map, bold simple shapes that still read at very small size, history documentary thumbnail style, sharp focus, the left quarter, the right quarter and the top fifth of the frame kept calm with no important detail, no text, no labels, no place names, no numbers, no legend, no compass, no scale bar, no border or frame, no people, no watermark, 16:9

## Never
- Flat illustration, poster, vector, "MS Paint" or cartoon wording: not our thumbnail look.
- Text, numbers or stamps in the picture: headlines are added on the Thumbnails tab.
- A person in a scene prompt: people are made as characters and placed by the template.
