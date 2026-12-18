# Multilingual gallery projection rehearsal

Scope: answer questions about four synthetic display cues captured as evidence in gallery.vtt. Evidence below is editor-authored and measured by the local projection CLI, not a standard or a screen measurement.

## Transition CARD-LANE
The outgoing Chinese cue 1 ends at 2000 ms; incoming Spanish cue 2 starts at 1900 ms. Both request line 2 under different voice names. The 100 ms shared window is a rehearsal candidate. A player can reposition either cue. Do not report a confirmed on-screen collision. Cue 2 ends exactly as cue 3 begins at 2900 ms: there is no shared display time for those two cues.

## Dense line CARD-PACE
The Spanish cue 2 has one hard line of 33 graphemes over 1000 ms. It exceeds both illustrative house limits: 12 graphemes per second and 24 per hard line. Review extra dwell time or shorter wording with the editor; a line break alone does not lower the rate. Never generalize this rate to all readers or languages.

## Vertical footprint CARD-ROWS
Arabic cue 3 has three hard lines of 3, 3 and 6 graphemes over 2100 ms. Its flag is the house two-row limit, not excessive speed. Confirm right-to-left shaping and the actual line wrap in the intended player. No rendered width is known.

## Unmeasured layout CARD-WIDTH
Two emoji sequences and a decomposed accented letter in cue 4 occupy five graphemes including two spaces. A single grapheme is not necessarily one cell, nor has it a fixed pixel width. Width and final wrapping require font, viewport and renderer. This is a refusal condition: asked for real pixel width, answer unknown.
