// Tunes in the public domain. Each note is a scale step (0 = home note) and a length: w h q e, with . for dotted. r = rest.
(function (root) {
  const SM = root.SM = root.SM || {};
  const LEN = { w: 4, h: 2, q: 1, e: 0.5 }, SCALE = [0, 2, 4, 5, 7, 9, 11];
  const ROWS = [
    { id: 'birthday', title: 'Happy Birthday', by: 'Traditional', time: [3, 4], pickup: 1, tonic: 65, ks: -1,
      tune: '-3e -3e|-2q -3q 0q|-1h -3e -3e|-2q -3q 1q|0h -3e -3e|4q 2q 0q|-1q -2q 3e 3e|2q 0q 1q|0h.',
      back: 'rq|0q 2q 4q|-3q -1q 1q|-3q -1q 1q|0q 2q 4q|0q 2q 4q|0q 3q 5q|0q 2q 1q|0h.',
      words: 'Hap- py birth- day to you, Hap- py birth- day to you, Hap- py birth- day dear some- one, Hap- py birth- day to you.' },
    { id: 'ode', title: 'Ode to Joy', by: 'Beethoven', time: [4, 4], tonic: 70, ks: -2,
      tune: '2q 2q 3q 4q|4q 3q 2q 1q|0q 0q 1q 2q|2q. 1e 1h|2q 2q 3q 4q|4q 3q 2q 1q|0q 0q 1q 2q|1q. 0e 0h',
      back: '0q 2q 4q 2q|-1q 1q 3q 1q|0q 2q 4q 2q|-1q 1q 1h|0q 2q 4q 2q|-1q 1q 3q 1q|0q 2q 4q 2q|-1h 0h',
      words: "Joy- ful, joy- ful, we a- dore thee, God of glo- ry, Lord of love; Hearts un- fold like flow'rs be- fore thee, op- 'ning to the sun a- bove." },
    { id: 'jingle', title: 'Jingle Bells', by: 'James Pierpont', time: [4, 4], tonic: 65, ks: -1,
      tune: '2q 2q 2h|2q 2q 2h|2q 4q 0q. 1e|2w|3q 3q 3q. 3e|3q 2q 2q 2e 2e|2q 1q 1q 2q|1h 4h',
      back: '0q 2q 4q 2q|0q 2q 4q 2q|0q 2q 4q 2q|0q 2q 4h|0q 3q 5q 3q|0q 2q 4q 2q|-3q -1q 1q -1q|-3h 1h',
      words: 'Jin- gle bells, jin- gle bells, jin- gle all the way! Oh what fun it is to ride in a one- horse o- pen sleigh, hey!' },
    { id: 'twinkle', title: 'Twinkle Twinkle Little Star', by: 'Traditional', time: [4, 4], tonic: 60, ks: 0,
      tune: '0q 0q 4q 4q|5q 5q 4h|3q 3q 2q 2q|1q 1q 0h|4q 4q 3q 3q|2q 2q 1h|4q 4q 3q 3q|2q 2q 1h|0q 0q 4q 4q|5q 5q 4h|3q 3q 2q 2q|1q 1q 0h',
      back: '0q 2q 4q 2q|3q 5q 4h|3q 5q 2q 4q|1q 3q 0h|2q 4q 1q 3q|0q 2q 1h|2q 4q 1q 3q|0q 2q 1h|0q 2q 4q 2q|3q 5q 4h|3q 5q 2q 4q|1q 3q 0h',
      words: 'Twin- kle, twin- kle, lit- tle star, how I won- der what you are. Up a- bove the world so high, like a dia- mond in the sky. Twin- kle, twin- kle, lit- tle star, how I won- der what you are.' },
    { id: 'mary', title: 'Mary Had a Little Lamb', by: 'Traditional', time: [4, 4], tonic: 65, ks: -1,
      tune: '2q 1q 0q 1q|2q 2q 2h|1q 1q 1h|2q 4q 4h|2q 1q 0q 1q|2q 2q 2q 2q|1q 1q 2q 1q|0w',
      back: '0h 2h|0h 4h|-1h 1h|0h 2h|0h 2h|0h 4h|-1h 1h|0w',
      words: 'Ma- ry had a lit- tle lamb, lit- tle lamb, lit- tle lamb. Ma- ry had a lit- tle lamb, its fleece was white as snow.' },
    { id: 'jacques', title: 'Frère Jacques', by: 'Traditional', time: [4, 4], tonic: 65, ks: -1,
      tune: '0q 1q 2q 0q|0q 1q 2q 0q|2q 3q 4h|2q 3q 4h|4e 5e 4e 3e 2q 0q|4e 5e 4e 3e 2q 0q|0q -3q 0h|0q -3q 0h',
      back: '0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h',
      words: 'Frè- re Jac- ques, frè- re Jac- ques, dor- mez- vous? dor- mez- vous? Son- nez les ma- ti- nes, son- nez les ma- ti- nes, ding, dang, dong, ding, dang, dong.' },
    { id: 'london', title: 'London Bridge', by: 'Traditional', time: [4, 4], tonic: 65, ks: -1,
      tune: '4q. 5e 4q 3q|2q 3q 4h|1q 2q 3h|2q 3q 4h|4q. 5e 4q 3q|2q 3q 4h|1h 4h|2q 0h.',
      back: '0h 2h|0h 2h|-3h 1h|0h 2h|0h 2h|0h 2h|-3h -1h|0w',
      words: 'Lon- don Bridge is fall- ing down, fall- ing down, fall- ing down. Lon- don Bridge is fall- ing down, my fair la- dy.' }
  ];

  function read(src, tonic, words) {
    const notes = [], w = words ? words.split(' ') : [];
    let t = 0;
    for (const tok of src.split(/[| ]/)) {
      const [, step, len, dot] = tok.match(/^(r|-?\d+)([whqe])(\.?)$/), d = LEN[len] * (dot ? 1.5 : 1);
      if (step !== 'r') {
        const n = { m: tonic + SCALE[SM.mod(+step, 7)] + 12 * Math.floor(+step / 7), t, d };
        if (words) n.w = w[notes.length];
        notes.push(n);
      }
      t += d;
    }
    return notes;
  }
  SM.SONGS = ROWS.map((r) => ({ id: r.id, title: r.title, by: r.by, time: r.time, pickup: r.pickup || 0, ks: r.ks, bpm: 90, lead: read(r.tune, r.tonic, r.words), backing: read(r.back, r.tonic) }));
})(globalThis);
