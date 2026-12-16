# spillwise. · for Be Bodywise customers

*Spill it. We’ll get wise.*

**Results show at week 12. The pack runs out at week 5.** That gap is where people quietly stop. Press **Watch it work** on the home page for a 30-second guided demo of the whole flow, including the ticket the brand team receives.

**Your pack already knows your plan.** Most Be Bodywise buyers shop on Nykaa, Amazon or Myntra. Results take about 12 weeks, but a pack lasts 4 to 6, so many people quietly stop around week 5, and the brand never hears why.

spillwise turns the batch number already printed on every pack into one simple flow:

1. **Type the batch number.** No app, no login. The pack art shows where it's printed, and your number appears on it as you type.
2. **When did you open it?** Asked once. Missed days shift the weeks.
3. **Your plan.** A week ring, what to expect this week, a timeline you can drag, the run-out date, how to use it, and one optional WhatsApp reminder.
4. **15-second check-in.** Tap reasons, or type or speak in English, Hindi, Tamil, Malayalam, Kannada or Telugu. Drag the bottle to show what's left.
5. **The brand hears it.** Every check-in becomes a spill ticket tagged to batch, week and where it was bought, routed to the right team, with a batch radar that flags one bad batch in days (radar counts in the demo are sample numbers).
6. **One honest next step.** Keep going, a small fix, a free doctor, or the cheapest way to finish 12 weeks (direct is cheaper than the marketplace). Notes from others at your week, every star level.

## Machine learning, all in the browser
- **Language detection**: Unicode script, then marker words for romanised text ("romba", "ledu", "valare").
- **Reason**: per-language phrase lexicons combined with a Naive Bayes model (words, word pairs, character n-grams). Learns from "Not right?" corrections.
- **Tone**: lexicon + Naive Bayes. Sets the tone of the reply.
- **Chance of stopping early**: logistic regression, trained on simulated check-ins. Shown in "How this was decided".
- Accuracy shown in the app is measured on test phrases written for this prototype, not on real customers.

## Run
Static files, no build. Open `index.html` through any web server, or publish with GitHub Pages. Works offline after the first visit and can be added to the home screen.

## Honesty notes
Concept for the Mosaic Fellowship, not an official Bodywise site. Sample batches and notes are labelled. No names or phone numbers are stored. Not medical advice: a reaction always routes to a doctor. Prices checked 12 Dec 2026.
