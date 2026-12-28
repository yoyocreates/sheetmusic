# Sheet music app

Pick an instrument, find a tune, and play it from simple sheet music. Or hum a tune and have it written down.

- **Instruments:** trumpet, flute, trombone, cello, violin, clarinet. Clef, key and octave change to suit each one.
- **Parts:** vocals, music, both, or melody only.
- **Humming:** the microphone recording is analysed in the browser and never leaves the device. Notes can be fixed by hand.
- **Fast tune:** choose this before humming to pick up sixteenth notes.
- **Longer tunes:** hum one part at a time and join them together. A new part can be moved up or down to match.
- **Writing by hand:** choose a note length and tap the staff. Undo works for everything, and the tune is kept if the page closes.
- **Library:** 71 public-domain songs: kids, folk and party, Christmas, classical, hymns and anthems.
- **Your own scores:** opens MusicXML files (`.musicxml`, `.xml`, `.mxl`). PDF and MIDI aren't supported.

## Run it

`npm start`, then open http://localhost:8000. There is nothing to install. The microphone needs `localhost` or an https address.

`npm test` runs the tests. `npm run build` packs everything into `dist/sheet-music-app.html`.

## Layouts

Phones get one step per screen, computers get everything on one page, and tablets get that page with the side menu folded into a top bar.

## Songs and copyright

`js/songs.js` holds only public-domain tunes, with simple backing parts written for this app. Don't add songs still under copyright without a licence, including home-made transcriptions.

## Known limits

- Humming is one voice at a time and up to 30 seconds a part. It starts in 4/4; the time can be changed afterwards. There are no triplets.
- 54 of the 71 library tunes have been checked against public scores or transcriptions (Open Hymnal, Mutopia, John Chambers' ABC archive and others); small differences between published versions remain. Backing parts are our own simple chords and were not checked.
- No matching score was found for these 17, so they are still from memory: Alouette, Baa Baa Black Sheep, Can-Can, The Farmer in the Dell, Hot Cross Buns, Jasmine Flower, Michael Row the Boat Ashore, Morning Mood, Oh My Darling Clementine, Old MacDonald, Sakura, Skip to My Lou, The Star-Spangled Banner (only its older parent tune was found), Swan Lake, Symphony No. 40, When the Saints Go Marching In and the William Tell Overture.
- The longer classical pieces are just the well-known opening.
- Opened scores show the top line of the first two parts. Triplets are rounded, and changes of key or time part-way through are ignored.

## Credits

Music symbols come from [Bravura](https://github.com/steinbergmedia/bravura), SIL Open Font License (`js/BRAVURA-LICENSE.txt`).
