# Sheet music app

Pick an instrument, find a tune, and play it from simple sheet music. Or hum a tune and have it written down.

- **Instruments:** trumpet, flute, trombone, cello, violin, clarinet. Clef, key and octave change to suit each one.
- **Parts:** vocals, music, both, or melody only.
- **Humming:** the microphone recording is analysed in the browser and never leaves the device. Notes can be fixed by hand.
- **Your own scores:** opens MusicXML files (`.musicxml`, `.xml`, `.mxl`). PDF and MIDI aren't supported.

## Run it

`npm start`, then open http://localhost:8000. There is nothing to install. The microphone needs `localhost` or an https address.

`npm test` runs the tests. `npm run build` packs everything into `dist/sheet-music-app.html`.

## Layouts

Phones get one step per screen, computers get everything on one page, and tablets get that page with the side menu folded into a top bar.

## Songs and copyright

`js/songs.js` holds only public-domain tunes, with simple backing parts written for this app. Don't add songs still under copyright without a licence, including home-made transcriptions.

## Known limits

- Humming is written in 4/4, in eighth notes or longer, for one voice at a time.
- Opened scores show the top line of the first two parts. Triplets are rounded, and changes of key or time part-way through are ignored.

## Credits

Music symbols come from [Bravura](https://github.com/steinbergmedia/bravura), SIL Open Font License (`js/BRAVURA-LICENSE.txt`).
