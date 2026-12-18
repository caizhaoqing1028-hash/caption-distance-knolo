# Caption Distance

A small, local Knolo knowledge pack for reviewing multilingual captions before a gallery projection rehearsal. It points to cue numbers and editorial actions without claiming actual pixel measurement or silently rewriting captions.

## Review example

The outgoing Chinese cue 1 and incoming Spanish cue 2 request the same line for 100 ms; rehearse the transition on the target display. Cue 2 has 33 graphemes in 1,000 ms. The Arabic cue 3 is within the example speed limit but uses three hard rows. Cue 4 illustrates why emoji sequences and combining marks cannot be measured as code points or fixed pixels.

12 graphemes per second, 24 graphemes per hard line, and two rows are sample house settings, not WebVTT requirements or validated reading speeds across languages. Hard-line length is not rendered width. A shared requested line is not a confirmed screen collision.

## Run the independent preflight

Run these in this directory using Node 24 with Intl.Segmenter:

    node projection.mjs gallery.vtt
    node --test projection.test.mjs

No dependency install, credentials or network are required for these two commands. The sample contains only original synthetic cues. The script intentionally supports only plain text, optional single voice spans, and optional integer line positions.

## Verify the evidence locally

Use the challenge's @knolo/cli@6.2.11 with its reviewed dependency @knolo/core@6.2.4; see verification-toolchain.json for all exact versions used. The image was built with @knolo/box@0.1.2 and mounted on @knolo/mcp@0.2.4, with no Hub or model use.

    knolo verify image/skills.v5
    knolo receipt verify evidence/CARD-LANE.receipt.json --pack image/skills.v5
    knolo receipt cite evidence/CARD-LANE.receipt.json --pack image/skills.v5

Repeat verification with CARD-PACE, CARD-ROWS and CARD-WIDTH. Pin is in pin.json. Verify/cite results are included under evidence/. Only synthetic check IDs are queried, and caller metadata was redacted. A receipt demonstrates pack integrity and query replay, not that the underlying editorial judgment is true.

For a fresh local mount, configure one mount named 'skills' with the absolute image/skills.v5 path, SHA-256 and stateRoot from pin.json, absolute image/policy.json path, principal 'box:reader', and a synthetic matching agentId and agents array. Set auditDir to a new scratch directory. For a rebuild, give box only pack-source/skills and leave files, transcripts and memory scopes empty. Consult the sponsor's pack-share-mount and receipt-bundle guides for command details.

License: Apache-2.0. The source is original demo material; no user data or real captions are in the archive.
