---
name: Akhil Ram
description: A portfolio made of flying engineering documents
colors:
  sky-top: "#1230b4"
  sky-low: "#2a5ce4"
  ink: "#14245e"
  paper: "#ffffff"
  mark: "#ffd21f"
  pale: "#d5e0ff"
  red: "#c9281c"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "min(14.7vw, 46svh)"
    fontWeight: 900
    lineHeight: 0.92
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.3rem, 5.1vw, 5.6rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.4rem, 2.1vw, 2.1rem)"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 0.97rem + 0.42vw, 1.3rem)"
    fontWeight: 400
    lineHeight: 1.5
components:
  tab:
    backgroundColor: "{colors.mark}"
    textColor: "{colors.ink}"
    padding: "16px 40px 16px 22px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
---

# Design System: Akhil Ram

## Overview

**Creative North Star: "The paper storm"**

Akhil's work turns piles of engineering paperwork into answers. The page starts as a storm of that paperwork and puts it in order as the visitor scrolls: twenty sheets become two, one lands as a certificate, hundreds build a turbine, a library, a staircase, and finally paper planes.

## Colors

One blue sky, white paper, one yellow marker.

- **Yellow** marks what has been found or chosen, plus the name and the main link. It is never decoration.
- **Red** appears only as the pen ring around a failed value, on white paper.
- Text is white on the sky and ink on paper. The sky does not change from section to section; the paper does the changing.

## Typography

Archivo throughout, wide and heavy for headings, normal width for reading. No monospace, no labels above headings.

## Motion

- Every sheet belongs to one set. It flies from scene to scene and is never swapped for another picture.
- Scrolling moves the paper; choosing something (a part, a project, a year) moves only what it concerns.
- The pointer stirs nearby sheets.
- The windmill stands whole, then comes apart into its parts. A question lights the links it follows one at a time; what it finds turns yellow, everything else hangs back in the haze. Where the stage is under 560px wide, only the parts in the answer are shown, large and in reading order: a path runs down from side to side, and one part with several links stands on the left with the rest on the right.
- With reduced motion the scenes stand still and change without flight.

## Layout

- Words on one side, paper on the other. Sheets stay off text people need to read, also while flying: they settle before the words of the next section come up.
- The projects are a deck to swipe at every size: one large sheet that follows the finger, its neighbours peeking in, its words right beneath, and back and next buttons. It goes round, so there is always a sheet on both sides. On a phone on its side the words sit next to the sheet instead.
- At 900px and below, one column. The windmill's questions become one sliding row under the linked parts, with the answer below; on a phone there is one question at a time above the sheets, with back and next buttons. A phone on its side goes back to two columns. On very small screens the career path is a plain list.
- The certificate and the note are real page elements that fade in where their sheet lands, so they can be read, selected and edited.
- Without WebGL all words and controls remain; only the flying paper is missing.

## Navigation

A strip of white paper with one folded corner, fixed at the top centre, so it stands out from the sky and everything flying in it. A yellow marker slides to the current section or the link under the pointer. The name joins the strip once the big one has scrolled away. After a thin fold line, the last link switches to the notebook design; at 760px and below it is only the two arrows. At 900px and below, or on a phone on its side, the strip hides while scrolling down and returns on scrolling up.

## Do and don't

- Do print believable paperwork on the sheets: tables, curves, stamps, drawings.
- Do say when demo content is made up.
- Don't add cards, code styling, badges or a second accent colour.
- Don't let a background colour stand in for an idea.
