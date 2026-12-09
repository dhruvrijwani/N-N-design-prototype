# Nurture & Next website: prototype

## Version 4 (9 December 2026), after the Lumi's page discussion

- **Print stories in the client’s artwork**: the drawn vector characters are gone. Every character, cloud, moon and star in Under One Moon, Dream Atlas and Hush Hush is cut from the client’s print file (`../doc/P & D's.psd`, with `P & D's.ai`), on each print’s own paper colour. Flow, layouts and text are unchanged. The story covers (home, shop, product pages) and the round print swatches come from the same file. Rebuild the cut-outs with `tools/story-art/extract.py`.
- **Brand icons**: a set of eight SVG icons in the brand colours (temperature, feather, zip, cuff, tag, spin, tell, tuck-in) in `site/assets/icons/`, used for the home page benefits and Lumi’s bedtime ritual. Colours come from CSS variables, so a section can recolour them (gold on Lumi’s page). `python3 tools/icons/build.py` turns the files into the prototype bundle, the theme snippet `nn-icon.liquid`, the theme assets and the icon picker of the new `nn-icon-row` section. Preview: `site/assets/icons/preview.html`.
- **Lumi’s page**: “Choose an adventure” is replaced by “Every slice is a book”, the six Wonder Trails books as square thumbnails (the same pictures as the wheel’s slices) with Buy on Amazon. The card the wheel opens now starts the story (lines to read aloud and a question for the child) and ends with one button, Buy the book on Amazon. Amazon links are NEEDS INPUT. Book data and card copy: `site/assets/books.js`, shared with the Library.
- **Our story as PDF**: `exports/our-story-desktop.pdf` (1440 wide) and `exports/our-story-mobile.pdf` (390 wide), one section per page and one page per stop of the discovery. Rebuild with `tools/story-pdf/`.
- **Client files**: the print artwork is in `../doc/` (stored with Git LFS).

## Version 3 (22 November 2026), after the second round of feedback

- **Print stories** (all three): each is now its own picture book on one continuous scroll, no arrows, dots or swipe. Under One Moon (night, the sky filling with stars), Dream Atlas (a journey drawn like a map) and Hush Hush (darker and calmer page by page) each have their own palette and page layouts, with drawings standing in for the print artwork. The story text is unchanged.
- **Home**: two new sections. *From other parents*: three testimonials with a rating and the piece each child wears, before the bundles. *Real bedtimes*: a rail of vertical parent videos, each tagged with its product and opening with Shop this. Both use sample content and are marked NEEDS INPUT (Questions 18 and 19).
- **Our story**: exactly the client’s copy, in their three sections (brand story, founder story, why Nurture & Next exists), designed as one story with the two highlighted statements. Nothing added.
- **Lumi’s Library**: same theme as Lumi’s page (midnight navy, lamplight gold, card paper).
- **Footer › Help**: Contact us, FAQs, Shipping & delivery, Exchanges & returns, Track your order.
- **Lumi’s page** (was Prints): redesigned in the colours and feel of the wheel card from the box (midnight navy, lamplight gold, warm card paper; the site’s own fonts, no italics), with the printed wheel as the hero: the whole wheel turns one way and Lumi’s centre the other, and the adventure it stops on links to that book in the Library. Made for children: a lit ring of lamps that chases while it spins, tap the wheel itself, the book cover appears with a burst of stars, and six round “choose an adventure” pictures that spin the wheel to that story. A moon and twinkling stars, hills and a cloud edge between sections, drawn icons for the ritual, fanned covers with Lumi peeking. The wheel image is upscaled from a screenshot until the original file arrives. “Read them in order” (the print stories) is replaced by one link to the Library. Print stories remain on product pages and in the story reader.
- **AeroCool**: “In three prints, from newborn to four” is replaced by the client’s shorter copy, “A collection for every little stage”, with a Shop now button.
- **Product**: the features are explained in one section only, “Comfort in every little detail” (it replaces the icon row and “Made for the middle of the night”), using the client’s six lines. The short description no longer repeats them, and PJ set pages show only the details that apply to a PJ set.
- **Product**: the print story section shows only the story of the print being viewed. The other two stories are no longer listed beside it.
- **Our story, made lighter to read** (same words): two pictures beside the opening line, a small round photo on the founder picture, the pull quote on a blush card, a small moon above each highlighted statement, three round photos of little ones before the closing line, icons over purpose, belief and positioning, and product thumbnails by the collection line. Spacing tightened so each section fits on one laptop screen. Then motion and drawn touches: the headline lines rise in, photos unveil like a curtain and drift gently, a gold hand-drawn line draws under the two highlighted statements, a blush circle behind the founder photo, a lamp glow, bobbing round photos, self-drawing icons and twinkling stars. Off for anyone who turns motion down.
- **Bundle lines** (home cards and the bundle page): the line under each bundle name is now the client’s copy. Bedtime Rotation: “One to wear. One to spare.” Bedtime & Beyond: “For sleepy nights & busy little days.”
- **Home, closing call to action** before the footer: “Better nights start here.”, “Find the sleepwear that fits their stage.”, Shop 0–12M and Shop 1Y–4Y, over a quiet photo of a baby settling under a printed blanket.
- **Home**: testimonials heading “Good nights, in their own words.” and UGC heading “Real bedtimes, everywhere.”, as the client wrote them.
- **Our story opening** in the previous designer’s style: full-width parent-and-baby photo with a warm tint, “PARENTING HAS ENOUGH GUESSWORK.” in white capitals and “We’re here to rethink the little things.” large in italic taupe, thin circle lines.
- **Our story, redesigned as the founder telling her story** (same words): quiet and spacious in the spirit of Aesop, a simple grid, no icons, stars, squiggles or bubbles. Her story reads like a picture book: one paragraph at a time beside a large photo that changes as you scroll (on phones, each paragraph under its own photo). Only the opening line is italic.
- **Product page reviews**: stars and review count under the title, and a reviews section before the recommendations (average, rating split, fit scale, reviews with size bought and fit). Sample reviews per garment until the reviews app holds real ones.
- **Our story, two repeated lines removed** to lighten it: “Less time figuring it all out. More time enjoying the little moments.” now appears once (as the core belief), and the collection line in the closing section is gone (the brand story already says it). Client to confirm.
- **Our story in the previous designer’s look** throughout: warm brown, full-width photos with a warm tint for “Different families…” and “Because childhood…”, first lines in capitals with a larger taupe-pink second line, faint thin circle lines. Only the opening line is italic.
- **Our story**: the brand story on soft sand; her story now fits on one screen as a picture book (one paragraph at a time, turned with arrows, photo dots or a swipe), replacing the long scroll.
- **Our story, smaller type**: large text reduced by about a quarter; capitals only on the three photo sections; “The story behind Nurture & Next” is now a small label; the question and the closing heading in normal case.
- **Our story, “Different families…”** now on black with the statement in soft pink (no photo).

## Version 2 (16 November 2026), after the client's feedback

The client's email and the three print stories are in `../brief/`. What changed:

- **Catalogue**: eight products. The AeroCool Sleepsuit and PJ Set each come in Under One Moon, Dream Atlas and Hush Hush, and every print is its own product, linked by siblings both ways. Cloud Hopper and Little Wild Trio grip socks complete the range. Dummy products are removed.
- **Design system**: charcoal text, products on white, each print with its own colour field, a nine-style type scale, italic only in stories and quotes, and Stiletto's own motion timings (Brand tab).
- **New pages**: Bundles (configurable: Bedtime Rotation and Bedtime & Beyond, 7% off), Prints (QR landing, a playable Lumi wheel and a story reader for the three stories), and separate Shipping, Exchanges and Size guide pages.
- **Rebuilt**: Home, Shop (by garment and by print), Product, AeroCool (four-stage stepper), Our story (about 40% shorter), Library and Help.
- **Placeholders**: the print and Lumi drawings, the wheel situations, the measurements and every price except AED 349. All are marked NEEDS INPUT and listed in the Questions tab.

Everything below describes version 1 and is kept for reference.

---

A clickable prototype of the Nurture & Next website, built to match the Stiletto Shopify theme (v5.2.2) section by section, so that once it is approved it can be built in Shopify as shown. Nothing has been built or published on Shopify yet.

## Open it

Double-click `index.html`. It runs from the folder in Chrome or Edge with no server and no internet connection (fonts and images are included).

## Sharing it online

It is a static site with no build step, so it deploys to Vercel as it is: choose "Other" as the framework and leave the build command empty.

- `vercel.json` asks search engines not to index any page.
- A page opened outside the presentation shows a one-line notice that it is a design prototype and not the live store.

To keep it to invited reviewers, open the Vercel project's Settings › Deployment Protection, choose **All Deployments** with Vercel Authentication, then use **Share › Anyone with the link**.

## What you are looking at

| Tab | What it is |
|---|---|
| **Brand** | The identity: colours, type, logo, photography, voice, and where each lives in Stiletto. Start here. |
| **Home, Shop, Product, Bag, Our story, The fabric, Library, Journal, Help & contact** | The pages. Each is one real responsive page: the Mobile and Desktop views are the same code at 390px and 1440px. |
| **Design review, Build plan, Questions** | What was wrong with the previous design and what Stiletto can do; how to build it; what only Nurture & Next can answer. |

On a page tab, the second bar controls the view:

- **Mobile / Desktop** switches the frame.
- **New / Previous design / Side by side** shows the new prototype, the previous designer's Figma frame, or both.
- **Notes** opens the panel on the right: each change, what the previous design did, and why it matters. Tap a note to jump to it on the page; tap a numbered pin to find its note.
- **Build labels** outlines every part of the page and says how it is built in Stiletto: `NATIVE` (a built-in section, block or setting), `CUSTOM` (a small piece of new code), `APP`, or `NEEDS INPUT` (waiting on a fact or asset from Nurture & Next).
- **Bag** has two views: the bag page and the drawer that opens when something is added.
- **Open this page on its own** opens the page without the frame, for a phone or a second screen.

The pages link to each other and behave like a store: tabs and filters work, prints change the photos, sizes select, and the bag keeps its items (in this browser only). The tabs follow you as you click through. Left and right arrow keys move between tabs.

## The direction

A faithful port of the previous designer's latest frames, tidied: the same sections in the same order, with the brand's own copy, photographs, colours (seven from the guidelines) and typefaces (Newsreader and DM Sans). What changed is what was broken or missing: phone layouts for every page, one currency (AED) and one set of product names, the pages that buttons led to (shop, bag, journal), and no unfinished facts or invented reviews shown to customers. Bigger structural changes are left for the client's feedback round.

## What is real and what is illustrative

From the Figma file and brand guidelines (16 November 2026): all copy, photographs, book illustrations, logo, colours, fonts, the AED 349 sleepsuit price, delivery and exchange terms, product details, fabric and care facts.

Illustrative, and marked `NEEDS INPUT`:

- every price except AED 349 (scaled from it), and bundle prices
- PJ set sizes, size chart measurements (marked "sample")
- the testimonial and the "real bedtimes" videos (pre-launch)
- contact email, phone and hours; payment methods
- print story lines and one suggested journal title
- the domain (nurtureandnext.com is assumed)

## Gaps to know about

1. No phone designs existed, so the Previous design view on Mobile is the desktop frame scaled down.
2. Several images in the Figma file are small (about 680px wide) and many have captions baked in. They were cropped clean for review; clean full-resolution originals are needed for launch.
3. Checkout is Shopify's own page and is not mocked up.

## Before anything is built

The Questions tab lists 24 questions. Three matter most: the real AED prices, which print names are final, and whether the testimonial and videos are from real testers.
