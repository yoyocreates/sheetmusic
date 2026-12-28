// Tunes in the public domain. Each note is a scale step (0 = home note) and a length: w h q e s, with . for dotted.
// # or b in front raises or lowers it, r is a rest, ~ ties it to the next note. In words, _ holds the last syllable.
// Chords are scale numbers, one per full bar; / splits a bar in two and + makes the chord major. They make a simple backing part.
(function (root) {
  const SM = root.SM = root.SM || {};
  const LEN = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 }, SCALE = [0, 2, 4, 5, 7, 9, 11];
  const ROWS = [
    { id: 'birthday', kind: 'folk', title: 'Happy Birthday', by: 'Traditional', time: '3/4', key: 'F',
      tune: '-3e -3e|-2q -3q 0q|-1h -3e -3e|-2q -3q 1q|0h -3e -3e|4q 2q 0q|-1q -2q 3e 3e|2q 0q 1q|0h.',
      back: 'rq|0q 2q 4q|-3q -1q 1q|-3q -1q 1q|0q 2q 4q|0q 2q 4q|0q 3q 5q|0q 2q 1q|0h.',
      words: 'Hap- py birth- day to you, Hap- py birth- day to you, Hap- py birth- day dear some- one, Hap- py birth- day to you.' },
    { id: 'ode', kind: 'classical', title: 'Ode to Joy', by: 'Beethoven', time: '4/4', key: 'Bb',
      tune: '2q 2q 3q 4q|4q 3q 2q 1q|0q 0q 1q 2q|2q. 1e 1h|2q 2q 3q 4q|4q 3q 2q 1q|0q 0q 1q 2q|1q. 0e 0h',
      back: '0q 2q 4q 2q|-1q 1q 3q 1q|0q 2q 4q 2q|-1q 1q 1h|0q 2q 4q 2q|-1q 1q 3q 1q|0q 2q 4q 2q|-1h 0h',
      words: "Joy- ful, joy- ful, we a- dore thee, God of glo- ry, Lord of love; Hearts un- fold like flow'rs be- fore thee, op- 'ning to the sun a- bove." },
    { id: 'jingle', kind: 'christmas', title: 'Jingle Bells', by: 'James Pierpont', time: '4/4', key: 'F',
      tune: '2q 2q 2h|2q 2q 2h|2q 4q 0q. 1e|2w|3q 3q 3q. 3e|3q 2q 2q 2e 2e|2q 1q 1q 2q|1h 4h',
      back: '0q 2q 4q 2q|0q 2q 4q 2q|0q 2q 4q 2q|0q 2q 4h|0q 3q 5q 3q|0q 2q 4q 2q|-3q -1q 1q -1q|-3h 1h',
      words: 'Jin- gle bells, jin- gle bells, jin- gle all the way! Oh what fun it is to ride in a one- horse o- pen sleigh, hey!' },
    { id: 'twinkle', kind: 'kids', title: 'Twinkle Twinkle Little Star', by: 'Traditional', time: '4/4', key: 'C',
      tune: '0q 0q 4q 4q|5q 5q 4h|3q 3q 2q 2q|1q 1q 0h|4q 4q 3q 3q|2q 2q 1h|4q 4q 3q 3q|2q 2q 1h|0q 0q 4q 4q|5q 5q 4h|3q 3q 2q 2q|1q 1q 0h',
      back: '0q 2q 4q 2q|3q 5q 4h|3q 5q 2q 4q|1q 3q 0h|2q 4q 1q 3q|0q 2q 1h|2q 4q 1q 3q|0q 2q 1h|0q 2q 4q 2q|3q 5q 4h|3q 5q 2q 4q|1q 3q 0h',
      words: 'Twin- kle, twin- kle, lit- tle star, how I won- der what you are. Up a- bove the world so high, like a dia- mond in the sky. Twin- kle, twin- kle, lit- tle star, how I won- der what you are.' },
    { id: 'mary', kind: 'kids', title: 'Mary Had a Little Lamb', by: 'Traditional', time: '4/4', key: 'F',
      tune: '2q 1q 0q 1q|2q 2q 2h|1q 1q 1h|2q 4q 4h|2q 1q 0q 1q|2q 2q 2q 2q|1q 1q 2q 1q|0w',
      back: '0h 2h|0h 4h|-1h 1h|0h 2h|0h 2h|0h 4h|-1h 1h|0w',
      words: 'Ma- ry had a lit- tle lamb, lit- tle lamb, lit- tle lamb. Ma- ry had a lit- tle lamb, its fleece was white as snow.' },
    { id: 'jacques', kind: 'kids', title: 'Frère Jacques', by: 'Traditional', time: '4/4', key: 'F',
      tune: '0q 1q 2q 0q|0q 1q 2q 0q|2q 3q 4h|2q 3q 4h|4e 5e 4e 3e 2q 0q|4e 5e 4e 3e 2q 0q|0q -3q 0h|0q -3q 0h',
      back: '0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h|0h -3h',
      words: 'Frè- re Jac- ques, frè- re Jac- ques, dor- mez- vous? dor- mez- vous? Son- nez les ma- ti- nes, son- nez les ma- ti- nes, ding, dang, dong, ding, dang, dong.' },
    { id: 'london', kind: 'kids', title: 'London Bridge', by: 'Traditional', time: '4/4', key: 'F',
      tune: '4q. 5e 4q 3q|2q 3q 4h|1q 2q 3h|2q 3q 4h|4q. 5e 4q 3q|2q 3q 4h|1h 4h|2q 0h.',
      back: '0h 2h|0h 2h|-3h 1h|0h 2h|0h 2h|0h 2h|-3h -1h|0w',
      words: 'Lon- don Bridge is fall- ing down, fall- ing down, fall- ing down. Lon- don Bridge is fall- ing down, my fair la- dy.' },
    { id: 'row', kind: 'kids', title: 'Row, Row, Row Your Boat', by: 'Traditional', time: '6/8', key: 'C',
      tune: '0q. 0q.|0q 1e 2q.|2q 1e 2q 3e|4h.|7e 7e 7e 4e 4e 4e|2e 2e 2e 0e 0e 0e|4q 3e 2q 1e|0h.',
      chords: '1|1|1|1|1|1|5|1',
      words: 'Row, row, row your boat, gent- ly down the stream. Mer- ri- ly, mer- ri- ly, mer- ri- ly, mer- ri- ly, life is but a dream.' },
    { id: 'spider', kind: 'kids', title: 'Itsy Bitsy Spider', by: 'Traditional', time: '6/8', key: 'F',
      tune: '-3e|0q 0e 0q 1e|2q. 2q 2e|1q 0e 1q 2e|0q. rq.|2q. 2q 3e|4q. 4q.|3q 2e 3q 4e|2h.|0q. 0q 1e|2q. 2q.|1q 0e 1q 2e|0q. -3q -3e|0q 0e 0q 1e|2q. 2q 2e|1q 0e 1q 2e|0h.',
      chords: '1|1|5|1|1|1|5|1|1|1|5|1|1|1|5|1',
      words: 'The it- sy bit- sy spi- der climbed up the wa- ter spout. Down came the rain and washed the spi- der out. Out came the sun and dried up all the rain, and the it- sy bit- sy spi- der climbed up the spout a- gain.' },
    { id: 'macdonald', kind: 'kids', title: 'Old MacDonald Had a Farm', by: 'Traditional', time: '4/4', key: 'F',
      tune: '0q 0q 0q -3q|-2q -2q -3h|2q 2q 1q 1q|0h. -3q|0q 0q 0q -3q|-2q -2q -3h|2q 2q 1q 1q|0h. -3e -3e|0q 0q 0q -3e -3e|0q 0q 0h|0e 0e 0q 0e 0e 0q|0e 0e 0e 0e 0q 0q|0q 0q 0q -3q|-2q -2q -3h|2q 2q 1q 1q|0w',
      chords: '1|4/1|1/5|1|1|4/1|1/5|1|1|1|1|1|1|4/1|1/5|1',
      words: 'Old Mac- Don- ald had a farm, E I E I O! And on that farm he had a cow, E I E I O! With a moo moo here, and a moo moo there, here a moo, there a moo, ev- \'ry- where a moo moo, Old Mac- Don- ald had a farm, E I E I O!' },
    { id: 'weasel', kind: 'kids', title: 'Pop Goes the Weasel', by: 'Traditional', time: '6/8', key: 'F',
      tune: '0q 0e 1q 1e|2e 4e 2e 0q -3e|0q 0e 1q 1e|2q. 0q -3e|0q 0e 1q 1e|2e 4e 2e 0q.|5q. 1q 3e|2q. 0q.',
      chords: '1/5|1|1/5|1|1/5|1|4/5|1',
      words: 'All a- round the mul- ber- ry bush, the mon- key chased the wea- sel; the mon- key thought \'twas all in good fun, Pop! goes the wea- sel.' },
    { id: 'baa', kind: 'kids', title: 'Baa, Baa, Black Sheep', by: 'Traditional', time: '4/4', key: 'C',
      tune: '0q 0q 4q 4q|5e 5e 5e 5e 4h|3q 3q 2q 2q|1q 1q 0h|4q 4e 4e 3q 3q|2q 2e 2e 1h|4q 4e 4e 3e 3e 3e 3e|2q 2e 2e 1h',
      chords: '1|4/1|4/1|5/1|1/4|1/5|1/4|1/5',
      words: 'Baa, baa, black sheep, have you an- y wool? Yes sir, yes sir, three bags full. One for the mas- ter, one for the dame, one for the lit- tle boy who lives down the lane.' },
    { id: 'oldman', kind: 'kids', title: 'This Old Man', by: 'Traditional', time: '4/4', key: 'C',
      tune: '4q 2q 4h|4q 2q 4h|5q 4q 3q 2q|1q 2q 3q 2e 3e|4q 0q 0e 0e 0q|0e 1e 2e 3e 4h|4q 1q 1q 3q|2q 1q 0h',
      chords: '1|1|4/1|5|1|1|5|5/1',
      words: 'This old man, he played one, he played knick- knack on my thumb, with a knick- knack pad- dy whack, give the dog a bone, this old man came roll- ing home.' },
    { id: 'skip', kind: 'kids', title: 'Skip to My Lou', by: 'Traditional', time: '4/4', key: 'F',
      tune: '2h 0h|2q 2e 2e 4h|1h -1h|1q 1e 1e 3h|2h 0h|2q 2e 2e 4h|1q 2e 3e 2q 1q|0h 0h',
      chords: '1|1|5|5|1|1|5|1',
      words: 'Lou, Lou, skip to my Lou, Lou, Lou, skip to my Lou, Lou, Lou, skip to my Lou, skip to my Lou, my dar- ling.' },
    { id: 'buns', kind: 'kids', title: 'Hot Cross Buns', by: 'Traditional', time: '4/4', key: 'F',
      tune: '2h 1h|0w|2h 1h|0w|0q 0q 0q 0q|1q 1q 1q 1q|2h 1h|0w',
      chords: '1/5|1|1/5|1|1|5|1/5|1',
      words: 'Hot cross buns! Hot cross buns! One a pen- ny, two a pen- ny, hot cross buns!' },
    { id: 'mice', kind: 'kids', title: 'Three Blind Mice', by: 'Traditional', time: '6/8', key: 'C',
      tune: '2q. 1q.|0h.|2q. 1q.|0h.|4q. 3q 3e|2h.|4q. 3q 3e|2q. rq 4e|7q 7e 6e 5e 6e|7q 4e 4q 4e|7e 7e 7e 6e 5e 6e|7q 4e 4q 4e|7e 7e 7e 6e 5e 6e|7e 4e 4e 4q 3e|2q. 1q.|0h.',
      chords: '1/5|1|1/5|1|1/5|1|1/5|1|5|1|5|1|5|1|1/5|1',
      words: 'Three blind mice, three blind mice, see how they run, see how they run! They all ran af- ter the farm- er\'s wife, who cut off their tails with a carv- ing knife, did you ev- er see such a sight in your life, as three blind mice?' },
    { id: 'dell', kind: 'kids', title: 'The Farmer in the Dell', by: 'Traditional', time: '6/8', key: 'F',
      tune: '-3e|0q 0e 0q 0e|0q. rq 1e|2q 2e 2q 2e|2q. rq.|4q. 4q 5e|4q 2e 0q 1e|2q 2e 1q 1e|0h.',
      chords: '1|1|1|1|1|1|1/5|1',
      words: 'The farm- er in the dell, the farm- er in the dell, heigh ho, the der- ry- o, the farm- er in the dell.' },
    { id: 'lightly', kind: 'kids', title: 'Lightly Row', by: 'Traditional', time: '4/4', key: 'C',
      tune: '4q 2q 2h|3q 1q 1h|0q 1q 2q 3q|4q 4q 4h|4q 2q 2h|3q 1q 1h|0q 2q 4q 4q|2w|1q 1q 1q 1q|1q 2q 3h|2q 2q 2q 2q|2q 3q 4h|4q 2q 2h|3q 1q 1h|0q 2q 4q 4q|0w',
      chords: '1|5|1|1|1|5|1|1|5|5|1|1|1|5|1|1' },
    { id: 'claire', kind: 'folk', title: 'Au Clair de la Lune', by: 'Traditional French', time: '4/4', key: 'F',
      tune: '0q 0q 0q 1q|2h 1h|0q 2q 1q 1q|0w|0q 0q 0q 1q|2h 1h|0q 2q 1q 1q|0w|1q 1q 1q 1q|-2h -2h|1q 0q -1q -2q|-3w|0q 0q 0q 1q|2h 1h|0q 2q 1q 1q|0w',
      chords: '1|1/5|1/5|1|1|1/5|1/5|1|5|2|5|5|1|1/5|1/5|1',
      words: 'Au clair de la lu- ne, mon a- mi Pier- rot, prê- te- moi ta plu- me pour é- crire un mot. Ma chan- delle est mor- te, je n\'ai plus de feu; ou- vre- moi ta por- te pour l\'a- mour de Dieu.' },
    { id: 'alouette', kind: 'folk', title: 'Alouette', by: 'Traditional French-Canadian', time: '4/4', key: 'F',
      tune: '0q. 1e 2q 2q|1e 0e 1e 2e 0q -3q|0q. 1e 2q 2q|1e 0e 1e 2e 0h',
      chords: '1|5/1|1|5/1',
      words: 'A- lou- et- te, gen- tille a- lou- et- te, A- lou- et- te, je te plu- me- rai.' },
    { id: 'avignon', kind: 'folk', title: 'Sur le Pont d’Avignon', by: 'Traditional French', time: '4/4', key: 'F',
      tune: '0q 0q 0h|1q 1q 1h|2q 3q 4q 0q|-1q 1q -3h|0q 0q 0h|1q 1q 1h|2q 3q 4q 0q|1q -1q 0h',
      chords: '1|5|1|5|1|5|1|5/1',
      words: 'Sur le pont d\'A- vi- gnon, l\'on y dan- se, l\'on y danse; sur le pont d\'A- vi- gnon, l\'on y dan- se tous en rond.' },
    { id: 'saints', kind: 'folk', title: 'When the Saints Go Marching In', by: 'Traditional', time: '4/4', key: 'F',
      tune: '0q 2q 3q|4w|rq 0q 2q 3q|4w|rq 0q 2q 3q|4h 2h|0h 2h|1w|rq 2q 2q 1q|0h. 0q|2h 4q 4q|4q 3h.|rh 2q 3q|4h 2h|0h 1h|0w',
      chords: '1|1|1|1|1|1|5|5|1|1|4|4|1|1/5|1',
      words: 'Oh when the saints go march- ing in, oh when the saints go march- ing in, Lord, how I want to be in that num- ber, when the saints go march- ing in.' },
    { id: 'grace', kind: 'hymns', title: 'Amazing Grace', by: 'Traditional, words by John Newton', time: '3/4', key: 'F',
      tune: '-3q|0h 2e 0e|2h 1q|0h -2q|-3h -3q|0h 2e 0e|2h 1q|4h.~|4h 2q|4q. 2e 4e 2e|0h -3q|-2q. 0e 0e -2e|-3h -3q|0h 2e 0e|2h 1q|0h.',
      chords: '1|1|4|1|1|1|5|5|1|1|4|1|1|5|1',
      words: 'A- maz- ing _ grace, how sweet the sound that saved a _ wretch like me! I once _ was _ lost, but now _ am _ found, was blind, but _ now I see.' },
    { id: 'susanna', kind: 'folk', title: 'Oh! Susanna', by: 'Stephen Foster', time: '4/4', key: 'F',
      tune: '0e 1e|2q 4q 4q. 5e|4q 2q 0q. 1e|2q 2q 1q 0q|1h. 0e 1e|2q 4q 4q. 5e|4q 2q 0q. 1e|2q 2q 1q 1q|0h. rq|3h 3h|5q 5h 5q|4q 4q 2q 0q|1h. 0e 1e|2q 4q 4q. 5e|4q 2q 0q. 1e|2q 2q 1q 1q|0h.',
      chords: '1|1|1|5|1|1|1/5|1|4|4|1|5|1|1|1/5|1',
      words: 'Oh I come from Al- a- ba- ma with my ban- jo on my knee, I\'m a- goin\' to Lou\'- si- an- a, my _ true love for to see. Oh! Su- san- na, oh don\'t you cry for me, for I come from Al- a- ba- ma with my ban- jo on my knee.' },
    { id: 'bonnie', kind: 'folk', title: 'My Bonnie Lies over the Ocean', by: 'Traditional Scottish', time: '3/4', key: 'F',
      tune: '-3q|2q 1q 0q|1q 0q -2q|-3q -5h~|-5h -3q|2q 1q 0q|0q -1q 0q|1h.~|1h -3q|2q 1q 0q|1q 0q -2q|-3q -5h~|-5h -3q|-2q 1q 0q|-1q -2q -1q|0h.~|0h',
      chords: '1|4|1|1|1|2|5|5|1|4|1|1|2|5|1|1',
      words: 'My Bon- nie lies o- ver the o- cean, my Bon- nie lies o- ver the sea; my Bon- nie lies o- ver the o- cean, oh bring back my Bon- nie to me.' },
    { id: 'clementine', kind: 'folk', title: 'Oh My Darling, Clementine', by: 'Traditional', time: '3/4', key: 'F',
      tune: '0e 0e|0q -3q 2e 2e|2q 0q 0e 2e|4q 4q 3e 2e|1h 1e 2e|3q 3q 2e 1e|2q 0q 0e 2e|1q -3q -1e 1e|0h',
      chords: '1|1|1|5|5|1|5|1',
      words: 'In a cav- ern, in a can- yon, ex- ca- vat- ing for a mine, dwelt a min- er, for- ty- nin- er, and his daugh- ter Clem- en- tine.' },
    { id: 'yankee', kind: 'folk', title: 'Yankee Doodle', by: 'Traditional', time: '4/4', key: 'G',
      tune: '0q 0q 1q 2q|0q 2q 1h|0q 0q 1q 2q|0h -1h|0q 0q 1q 2q|3q 2q 1q 0q|-1q -3q -2q -1q|0h 0h|-2q. -1e -2q -3q|-2q -1q 0h|-3q. -2e -3q -4q|-5h -3h|-2q. -1e -2q -3q|-2q -1q 0q -2q|-3q 0q -1q 1q|0h 0h',
      chords: '1|1/5|1|1/5|1|4|5|1|4|4/1|1|1/5|4|4|1/5|1',
      words: 'Yan- kee Doo- dle went to town rid- ing on a po- ny, stuck a feath- er in his cap and called it mac- a- ro- ni. Yan- kee Doo- dle, keep it up, Yan- kee Doo- dle dan- dy, mind the mu- sic and the step and with the girls be hand- y.' },
    { id: 'aura', kind: 'folk', title: 'Aura Lee', by: 'George Poulton', time: '4/4', key: 'F',
      tune: '-3q 0q -1q 0q|1q -2q 1h|0q -1q -2q -1q|0w|-3q 0q -1q 0q|1q -2q 1h|0q -1q -2q -1q|0w|2q 2q 2h|2q 2q 2h|2q 1q 0q 1q|2w|2q 2q 3q 2q|1q -2q 1h|0q -1q -2q -1q|0w',
      chords: '1|2|5|1|1|2|5|1|1|1|1/5|1|1|2|5|1',
      words: 'As the black- bird in the spring, \'neath the wil- low tree, sat and piped, I heard him sing, sing of Au- ra Lee. Au- ra Lee, Au- ra Lee, maid with gold- en hair, sun- shine came a- long with thee, swal- lows in the air.' },
    { id: 'greensleeves', kind: 'folk', title: 'Greensleeves', by: 'Traditional English', time: '6/8', key: 'G',
      tune: '-2e|0q 1e 2e. 3s 2e|1q -1e -3e. -2s -1e|0q -2e -2e. #-3s -2e|-1q #-3e -5q -2e|0q 1e 2e. 3s 2e|1q -1e -3e. -2s -1e|0e. -1s -2e #-3e. #-4s #-3e|-2q. -2q.|4q. 4e. #3s 2e|1q -1e -3e. -2s -1e|0q -2e -2e. #-3s -2e|-1q #-3e -5q.|4q. 4e. #3s 2e|1q -1e -3e. -2s -1e|0e. -1s -2e #-3e. #-4s #-3e|-2q. -2q.',
      chords: '6|5|6|3+|6|5|6/3+|6|1|5|6|3+|1|5|6/3+|6',
      words: 'A- las, my love, _ you do me wrong, _ to cast me off _ dis- cour- teous- ly, and I have loved _ you, oh, so long, _ de- light- _ ing in your com- pa- ny. Green- sleeves _ was all my joy, _ _ Green- sleeves was _ my de- light, _ Green- sleeves _ was my heart of _ gold, and who but my la- dy Green- sleeves.' },
    { id: 'auld', kind: 'folk', title: 'Auld Lang Syne', by: 'Traditional Scottish, words by Robert Burns', time: '4/4', key: 'F',
      tune: '-3q|0q. 0e 0q 2q|1q. 0e 1q 2q|0q. 0e 2q 4q|5h. 5q|4q. 2e 2q 0q|1q. 0e 1q 2q|0q. -2e -2q -3q|0h. 5q|4q. 2e 2q 0q|1q. 0e 1q 5q|4q. 2e 2q 4q|5h. 5q|4q. 2e 2q 0q|1q. 0e 1q 2q|0q. -2e -2q -3q|0h.',
      chords: '1|5|1|4|1|5|4/5|1|1|5|1|4|1|5|4/5|1',
      words: 'Should auld ac- quaint- ance be for- got, and nev- er brought to mind? Should auld ac- quaint- ance be for- got, and days of auld lang syne? For auld _ lang _ syne, my dear, for auld _ lang _ syne, we\'ll take a cup of kind- ness yet, for auld _ lang _ syne.' },
    { id: 'michael', kind: 'folk', title: 'Michael, Row the Boat Ashore', by: 'Traditional', time: '4/4', key: 'C',
      tune: '0q 2q|4q. 2e 4q 5q|4h 2q 4q|5h 4h~|4h 2q 4q|4q. 2e 3q 2q|1h 0q 1q|2h 1h|0h',
      chords: '1|1|4/1|1|1|5|1/5|1',
      words: 'Mi- chael, row the boat a- shore, hal- le- lu- jah! Mi- chael, row the boat a- shore, hal- le- lu- _ jah!' },
    { id: 'glory', kind: 'hymns', title: 'Glory, Glory, Hallelujah', by: 'Traditional', time: '4/4', key: 'C',
      tune: '4q. 3e 2e. 4s 7e. 8s|9h 7h|5q. 6e 7e. 6s 7e. 5s|4h 2h|4q. 3e 2e. 4s 7e. 8s|9h 7q 7q|8q 8q 7q 6q|7w',
      chords: '1|1|4|1|1|1/6|2/5|1',
      words: 'Glo- ry, glo- ry, hal- le- lu- jah! Glo- ry, glo- ry, hal- le- lu- jah! Glo- ry, glo- ry, hal- le- lu- jah! His truth is march- ing on.' },
    { id: 'sailor', kind: 'folk', title: 'Drunken Sailor', by: 'Traditional sea shanty', time: '4/4', key: 'C',
      tune: '5q 5e 5e 5q 5e 5e|5q 1q 3q 5q|4q 4e 4e 4q 4e 4e|4q 0q 2q 4q|5q 5e 5e 5q 5e 5e|5q 6q 7q 8q|7q 5q 4q 2q|1h 1h',
      chords: '2|2|1|1|2|2|1|2',
      words: 'What shall we do with the drunk- en sail- or, what shall we do with the drunk- en sail- or, what shall we do with the drunk- en sail- or, ear- ly in the morn- ing?' },
    { id: 'gifts', kind: 'folk', title: 'Simple Gifts', by: 'Joseph Brackett', time: '4/4', key: 'F',
      tune: '-3e -3e|0q 0e 1e 2e 0e 2e 3e|4q 4e 3e 2q 1e 0e|1q 1q 1q 1q|1e 2e 1e -1e -3q -3q|0e -1e 0e 1e 2q 1e 1e|2q 3q 4q 3e 2e|1q 1e 2e 1q 0e 0e|0h.',
      chords: '1|1|5|5|1|1|5|1' },
    { id: 'korobeiniki', kind: 'folk', title: 'Korobeiniki', by: 'Traditional Russian', time: '4/4', key: 'C',
      tune: '2q -1e 0e 1q 0e -1e|-2q -2e 0e 2q 1e 0e|-1q. 0e 1q 2q|0q -2q -2h|1q. 3e 5q 4e 3e|2q. 0e 2q 1e 0e|-1q -1e 0e 1q 2q|0q -2q -2h',
      chords: '3+|6|3+|6|2|1|3+|6' },
    { id: 'sakura', kind: 'folk', title: 'Sakura, Sakura', by: 'Traditional Japanese', time: '4/4', key: 'A',
      tune: '-2q -2q -1h|-2q -2q -1h|-2q -1q 0q -1q|-2q -1e -2e -4h|-5q -7q -5q -4q|-5q -5e -7e -8h|-2q -1q 0q -1q|-2q -1e -2e -4h|-5q -7q -5q -4q|-5q -5e -7e -8h|-2q -2q -1h|-2q -2q -1h|-5q -4q -1e -2e -4q|-5w',
      chords: '6|6|6|4|6|3|6|4|6|3|6|6|4|6' },
    { id: 'jasmine', kind: 'folk', title: 'Jasmine Flower', by: 'Traditional Chinese', time: '4/4', key: 'F',
      tune: '2q 2e 4e 5e 7e 7e 5e|4q 4e 5e 4h|2q 2e 4e 5e 7e 7e 5e|4q 4e 5e 4h|4q 4q 4q 2e 4e|5q 5q 4h|2q 1e 2e 4q 2e 1e|0q 0e 1e 0h',
      chords: '1|1|1|1|1|4/1|1/5|1' },
    { id: 'silent', kind: 'christmas', title: 'Silent Night', by: 'Franz Gruber', time: '6/8', key: 'C',
      tune: '4e. 5s 4e 2q.|4e. 5s 4e 2q.|8q 8e 6q.|7q 7e 4q.|5q 5e 7e. 6s 5e|4e. 5s 4e 2q.|5q 5e 7e. 6s 5e|4e. 5s 4e 2q.|8q 8e 10e. 8s 6e|7q. 9q.|7e 4e 2e 4e. 3s 1e|0h.',
      chords: '1|1|5|1|4|1|4|1|5|1|1/5|1',
      words: 'Si- _ lent night, ho- _ ly night, all is calm, all is bright. Round yon Vir- _ gin, Moth- er and Child, ho- ly In- fant so ten- der and mild, sleep in heav- en- ly peace, _ sleep _ in heav- en- ly peace.' },
    { id: 'deck', kind: 'christmas', title: 'Deck the Halls', by: 'Traditional Welsh', time: '4/4', key: 'F',
      tune: '4q. 3e 2q 1q|0q 1q 2q 0q|1e 2e 3e 1e 2q. 1e|0q -1q 0h|4q. 3e 2q 1q|0q 1q 2q 0q|1e 2e 3e 1e 2q. 1e|0q -1q 0h|1q. 2e 3q 1q|2q. 3e 4q 1q|2e #3e 4q 5e 6e 7q|6q 5q 4h|4q. 3e 2q 1q|0q 1q 2q 0q|5e 5e 5e 5e 4q. 3e|2q 1q 0h',
      chords: '1|1|5/1|5/1|1|1|5/1|5/1|5|1|1|5|1|1|4/1|5/1',
      words: 'Deck the halls with boughs of hol- ly, fa la la la la, la la la la. \'Tis the sea- son to be jol- ly, fa la la la la, la la la la. Don we now our gay ap- par- el, fa la la, la la la, la la la. Troll the an- cient Yule- tide car- ol, fa la la la la, la la la la.' },
    { id: 'wish', kind: 'christmas', title: 'We Wish You a Merry Christmas', by: 'Traditional English', time: '3/4', key: 'F',
      tune: '-3q|0q 0e 1e 0e -1e|-2q -2q -2q|1q 1e 2e 1e 0e|-1q -3q -3q|2q 2e 3e 2e 1e|0q -2q -3e -3e|-2q 1q -1q|0h',
      chords: '1|4|2|5|1|4|5|1',
      words: 'We wish you a mer- ry Christ- mas, we wish you a mer- ry Christ- mas, we wish you a mer- ry Christ- mas and a hap- py New Year.' },
    { id: 'joy', kind: 'christmas', title: 'Joy to the World', by: 'Lowell Mason, words by Isaac Watts', time: '4/4', key: 'C',
      tune: '7h 6q. 5e|4h. 3q|2h 1h|0h. 4q|5h. 5q|6h. 6q|7h. 7q|7q 6q 5q 4q|4q. 3e 2q 7q|7q 6q 5q 4q|4q. 3e 2q 2q|2q 2q 2q 2e 3e|4h. 3e 2e|1q 1q 1q 1e 2e|3h. 2e 1e|0q 7h 5q|4q. 3e 2q 3q|2h 1h|0w',
      chords: '1/5|1|1/5|1|4|5|1|1|1|1|1|1|1|5|5|1/4|1|1/5|1',
      words: 'Joy to the world, the Lord is come; let earth re- ceive her King; let ev- _ \'ry _ heart _ _ pre- pare _ Him _ room, _ _ and heav\'n and na- ture _ sing, and _ heav\'n and na- ture _ sing, and _ heav\'n, _ and heav\'n _ and _ na- ture sing.' },
    { id: 'tannenbaum', kind: 'christmas', title: 'O Christmas Tree', by: 'Traditional German', time: '3/4', key: 'F',
      tune: '-3q|0e. 0s 0q. 1e|2e. 2s 2q. 2e|1e 2e 3q -1q|1q 0q -3q|0e. 0s 0q. 1e|2e. 2s 2q. 2e|1e 2e 3q -1q|1q 0q re 4e|4e 2e 5q. 4e|4e 3e 3q. 3e|3e 1e 4q. 3e|3e 2e 2q -3q|0e. 0s 0q. 1e|2e. 2s 2q. 2e|1e 2e 3q -1q|1q 0q',
      chords: '1|1|5|1|1|1|5|1|1|5|5|1|1|1|5|1',
      words: 'O Christ- mas tree, O Christ- mas tree, thy leaves are so un- chang- ing; O Christ- mas tree, O Christ- mas tree, thy leaves are so un- chang- ing. Not on- ly green when sum- mer\'s here, but al- so when \'tis cold and drear. O Christ- mas tree, O Christ- mas tree, thy leaves are so un- chang- ing.' },
    { id: 'wenceslas', kind: 'christmas', title: 'Good King Wenceslas', by: 'Traditional, words by J. M. Neale', time: '4/4', key: 'F',
      tune: '0q 0q 0q 1q|0q 0q -3h|-2q -3q -2q -1q|0h 0h|0q 0q 0q 1q|0q 0q -3h|-2q -3q -2q -1q|0h 0h|4q 3q 2q 1q|2q 1q 0h|-2q -3q -2q -1q|0h 0h|-3q -3q -2q -1q|0q 0q 1h|4q 3q 2q 1q|0h 3h|0w',
      chords: '1|1|4/5|1|1|1|4/5|1|1|1|4/5|1|5|1/5|1/5|1/4|1',
      words: 'Good King Wen- ces- las looked out on the Feast of Ste- phen, when the snow lay round a- bout, deep and crisp and e- ven. Bright- ly shone the moon that night, though the frost was cru- el, when a poor man came in sight, gath- \'ring win- ter fu- _ el.' },
    { id: 'nicholas', kind: 'christmas', title: 'Jolly Old Saint Nicholas', by: 'Traditional', time: '4/4', key: 'F',
      tune: '2q 2q 2q 2q|1q 1q 1h|0q 0q 0q 0q|2w|-2q -2q -2q -2q|-3q -3q 0h|-1q 0q 1q 2q|1w|2q 2q 2q 2q|1q 1q 1h|0q 0q 0q 0q|2w|-2q -2q -2q -2q|-3q -3q 0h|1q 0q 1q 2q|0w',
      chords: '1|5|6|1|4|1|5|5|1|5|6|1|4|1|5|1',
      words: 'Jol- ly old Saint Nich- o- las, lean your ear this way! Don\'t you tell a sin- gle soul what I\'m going to say; Christ- mas Eve is com- ing soon; now, you dear old man, whis- per what you\'ll bring to me; tell me if you can.' },
    { id: 'merry', kind: 'christmas', title: 'God Rest Ye Merry, Gentlemen', by: 'Traditional English', time: '4/4', key: 'G',
      tune: '-2q|-2q 2q 2q 1q|0q -1q -2q -3q|-2q -1q 0q 1q|2h. -2q|-2q 2q 2q 1q|0q -1q -2q -3q|-2q -1q 0q 1q|2h. 2q|3q 1q 2q 3q|4q 5q 2q 1q|0q -2q -1q 0q|1h 0q 1q|2h 3q 2q|2q 1q 0q -1q|-2h 0e -1e -2q|1h 0q 1q|2q 3q 4q 5q|2q 1q 0q -1q|-2h.',
      chords: '6|6|4|3|6|6|4|3|4|1|6|5|1|3|6|5|1|3|6',
      words: 'God rest ye mer- ry, gen- tle- men, let noth- ing you dis- may, re- mem- ber Christ our Sav- ior was _ born on Christ- mas Day, to save us all from Sa- tan\'s pow\'r when we were gone a- stray. O _ tid- ings of com- _ fort and joy, com- fort and joy, O _ tid- _ ings of com- _ fort and joy.' },
    { id: 'manger', kind: 'christmas', title: 'Away in a Manger', by: 'James R. Murray', time: '3/4', key: 'F',
      tune: '4q|4q. 3e 2q|2q. 1e 0q|0q -1q -2q|-3h -3q|-3q. -2e -3q|-3q 1q -1q|-2q -3q 0q|2h 4q|4q. 3e 2q|2q. 1e 0q|0q -1q -2q|-3h -3q|3q. 2e 1q|2q 1q 0q|1q -2q -1q|0h',
      chords: '1|1|4|1|5|5|1|1|1|1|4|1|5|1|5|1',
      words: 'A- way in a man- ger, no crib for a bed, the lit- tle Lord Je- sus laid down His sweet head. The stars in the bright sky looked down where He lay, the lit- tle Lord Je- sus, a- sleep on the hay.' },
    { id: 'hark', kind: 'christmas', title: 'Hark! The Herald Angels Sing', by: 'Felix Mendelssohn, words by Charles Wesley', time: '4/4', key: 'F',
      tune: '-3q 0q 0q. -1e|0q 2q 2q 1q|4q 4q 4q. 3e|2q 1q 2h|-3q 0q 0q. -1e|0q 2q 2q 1q|4q 1q 1q. -1e|-1q -2q -3h|4q 4q 4q 0q|3q 2q 2q 1q|4q 4q 4q 0q|3q 2q 2q 1q|5q. 5e 5q 4q|3q 2q 3h|1q 2e 3e 4q. 0e|0q 1q 2h|5q. 5e 5q 4q|3q 2q 3h|1q 2e 3e 4q. 0e|0q 1q 0h',
      chords: '1|1|1|1|1|1|5|5|1|5|1|5|4|2|5|1|4|2|5|1',
      words: 'Hark! the her- ald an- gels sing, _ “Glo- ry to the new- born King; peace on earth and mer- cy mild, _ God and sin- ners rec- on- ciled!” Joy- ful, all ye na- tions, rise, _ join the tri- umph of the skies; _ with th\'an- gel- ic host pro- claim, “Christ is _ born in Beth- le- hem!” Hark! the her- ald an- gels sing, “Glo- ry _ to the new- born King!”' },
    { id: 'noel', kind: 'christmas', title: 'The First Noel', by: 'Traditional English', time: '3/4', key: 'C',
      tune: '2e 1e|0q. 1e 2e 3e|4h 5e 6e|7q 6q 5q|4h 5e 6e|7q 6q 5q|4q 5q 6q|7q 4q 3q|2h 2e 1e|0q. 1e 2e 3e|4h 5e 6e|7q 6q 5q|4h 5e 6e|7q 6q 5q|4q 5q 6q|7q 4q 3q|2h 2e 1e|0q. 1e 2e 3e|4h 7e 6e|5h 5q|4h.|7q 6q 5q|4q 5q 6q|7q 4q 3q|2h',
      chords: '1|1|4|1|4|1|5|1|1|1|4|1|4|1|5|1|1|1|4|1|4|1|5|1' },
    { id: 'faithful', kind: 'christmas', title: 'O Come, All Ye Faithful', by: 'John Francis Wade', time: '4/4', key: 'G',
      tune: '0q|0h -3q 0q|1h -3h|2q 1q 2q 3q|2h 1h|0h -1q -2q|-1q 0q 1q 2q|-1h -2q. -3e|-3w|4h 3q 2q|3h 2h|1q 2q 0q 1q|-1q. -2e -3q 0q|0q -1q 0q 1q|0h -3q 2q|2q 1q 2q 3q|2h 1q 2q|3q 2q 1q 0q|-1h 0q 3q|2h 1q. 0e|0h.',
      chords: '1|5|1|1/5|6|5|5|5|1|4/1|5|5|1|1|1|1/5|4|5|1/5|1',
      words: 'O come, all ye faith- ful, joy- ful and tri- um- phant! O come ye, O come ye to Beth- le- _ hem. Come and be- hold Him, born the King of an- _ gels. O come, let us a- dore Him, O come, let us a- dore Him, O come, let us a- dore Him, Christ _ the _ Lord.' },
    { id: 'heard', kind: 'christmas', title: 'Angels We Have Heard on High', by: 'Traditional French', time: '4/4', key: 'F',
      tune: '2q 2q 2q 4q|4q. 3e 2h|2q 1q 2q 4q|2q. 1e 0h|2q 2q 2q 4q|4q. 3e 2h|2q 1q 2q 4q|2q. 1e 0h|4h 5e 4e 3e 2e|3h 4e 3e 2e 1e|2h 3e 2e 1e 0e|1q. -3e -3h|0q 1q 2q 3q|2h 1h|4h 5e 4e 3e 2e|3h 4e 3e 2e 1e|2h 3e 2e 1e 0e|1q. -3e -3h|0q 1q 2q 3q|2h 1h|0w',
      chords: '1|5/1|1|5/1|1|5/1|1|5/1|1|2|1|5|1|1/5|1|2|1|5|1|1/5|1',
      words: 'An- gels we have heard on high, sweet- ly sing- ing o\'er the plains, and the moun- tains in re- ply, ech- o- ing their joy- ous strains: Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a, in ex- cel- sis De- o, Glo- _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ ri- a, in ex- cel- sis De- _ o.' },
    { id: 'banner', kind: 'hymns', title: 'The Star-Spangled Banner', by: 'John Stafford Smith, words by Francis Scott Key', time: '3/4', key: 'C',
      tune: '4e. 2s|0q 2q 4q|7h 9e. 8s|7q 2q #3q|4h 4e 4e|9q. 8e 7q|6h 5e. 6s|7q 7q 4q|2q 0q 4e. 2s|0q 2q 4q|7h 9e. 8s|7q 2q #3q|4h 4e 4e|9q. 8e 7q|6h 5e. 6s|7q 7q 4q|2q 0q 9e 9e|9q 10q 11q|11h 10e 9e|8q 9q 10q|10h 10q|9q. 8e 7q|6h 5e 6e|7q 2q #3q|4h 4q|7q 7q 7e 6e|5q 5q 5q|8q 10e 9e 8e 7e|7q 6q 4e 4e|7q. 8e 9e 10e|11h 7e 8e|9q. 10e 8q|7h',
      chords: '1|1|1|5|1|5|1|1|1|1|1|5|1|5|1|1|1|1|5|5|1|5|1|5|1|4|2|5|1|1|5|1',
      words: 'O _ say, can you see, by the dawn\'s ear- ly light, what so proud- ly we hailed at the twi- light\'s last gleam- ing? Whose broad stripes and bright stars, through the per- il- ous fight, o\'er the ram- parts we watched were so gal- lant- ly stream- ing? And the rock- ets\' red glare, the bombs burst- ing in air, gave proof through the night that our flag was still there. O say, does that _ star- span- gled ban- ner _ yet _ wave _ o\'er the land _ of the free and the home of the brave?' },
    { id: 'america', kind: 'hymns', title: 'America (My Country, ’Tis of Thee)', by: 'Traditional, words by Samuel F. Smith', time: '3/4', key: 'F',
      tune: '0q 0q 1q|-1q. 0e 1q|2q 2q 3q|2q. 1e 0q|1q 0q -1q|0h.|4q 4q 4q|4q. 3e 2q|3q 3q 3q|3q. 2e 1q|2q 3e 2e 1e 0e|2q. 3e 4q|5e 3e 2q 1q|0h.',
      chords: '1|5|1|1|5|1|1|1|5|5|1|1|5|1',
      words: 'My coun- try, \'tis of thee, sweet land of lib- er- ty, of thee I sing; land where my fa- thers died, land of the pil- grims\' pride, from ev- _ \'ry _ moun- tain- side let _ free- dom ring!' },
    { id: 'beautiful', kind: 'hymns', title: 'America the Beautiful', by: 'Samuel Ward, words by Katharine Lee Bates', time: '4/4', key: 'C',
      tune: '4q|4q. 2e 2q 4q|4q. 1e 1q 2q|3q 4q 5q 6q|4h. 4q|4q. 2e 2q 4q|4q. 1e 1q 8q|#7q 8q 9q 5q|8h. 4q|9q. 9e 8q 7q|7q. 6e 6q 7q|8q 6q 5q 4q|7h. 7q|7q. 5e 5q 7q|7q. 4e 4q 4q|5q 7q 4q 8q|7h.',
      chords: '1|5|5|1|1|5|2+|5|1|5|5|1|4|1|4/5|1',
      words: 'O beau- ti- ful for spa- cious skies, for am- ber waves of grain, for pur- ple moun- tain maj- es- ties a- bove the fruit- ed plain! A- mer- i- ca! A- mer- i- ca! God shed His grace on thee, and crown thy good with broth- er- hood from sea to shin- ing sea!' },
    { id: 'taps', kind: 'hymns', title: 'Taps', by: 'Daniel Butterfield', time: '4/4', key: 'C',
      tune: '-3q. -3e 0h|-3q. 0e 2h|-3e 0e 2q -3e 0e 2q|-3e 0e 2h.|0q. 2e 4h|2h 0h|-3w|-3q. -3e 0h',
      chords: '1|1|1|1|1|1|1|1' },
    { id: 'abide', kind: 'hymns', title: 'Abide with Me', by: 'William Henry Monk, words by Henry Francis Lyte', time: '4/4', key: 'F',
      tune: '2h 2q 1q|0h 4h|5q 4q 4q 3q|2w|2h 3q 4q|5h 4h|3q 1q 2q #3q|4w|2h 2q 1q|0h 4h|4q 3q 3q 2q|1w|1h 2q 3q|2q 1q 0q 3q|2h 1h|0w',
      chords: '1|1|4/5|1|1|4/1|2|5|1|1|5|5|5|1|1/5|1',
      words: 'A- bide with me; fast falls the e- ven- tide; the dark- ness deep- ens; Lord, with me a- bide. When oth- er help- ers fail and com- forts flee, help of the help- less, O a- bide with me.' },
    { id: 'holy', kind: 'hymns', title: 'Holy, Holy, Holy', by: 'John Bacchus Dykes', time: '4/4', key: 'C',
      tune: '0q 0q 2q 2q|4h 4h|5h 5q 5q|4h 2h|4q. 4e 4q 4q|7h 6q 4q|1q 4q 5q. 4e|4w|0q 0q 2q 2q|4h 4h|5q. 5e 5q 5q|4h 4h|7h 4q 4q|5h 2h|3q 1q 1q. 0e|0w',
      chords: '1|5|4|1|5|1/5|5|5|1|1|4|1|6/3|4/1|5|1' },
    { id: 'canon', kind: 'classical', title: 'Canon in D', by: 'Johann Pachelbel', time: '4/4', key: 'D',
      tune: '2h 1h|0h -1h|-2h -3h|-2h -1h|0q 2q 4q 3q|2q 0q 2q 1q|0q -2q 0q 4q|3q 5q 4q 3q|2w',
      chords: '1/5|6/3|4/1|4/5|1/5|6/3|4/1|4/5|1' },
    { id: 'elise', kind: 'classical', title: 'Für Elise', by: 'Ludwig van Beethoven', time: '3/8', key: 'C',
      tune: '2s #1s|2s #1s 2s -1s 1s 0s|-2e rs -7s -5s -2s|-1e rs -5s #-3s -1s|0e rs -5s 2s #1s|2s #1s 2s -1s 1s 0s|-2e rs -7s -5s -2s|-1e rs -5s 0s -1s|-2q',
      chords: '6|6|3+|6|6|6|3+|6' },
    { id: 'kleine', kind: 'classical', title: 'Eine kleine Nachtmusik', by: 'Wolfgang Amadeus Mozart', time: '4/4', key: 'G',
      tune: '0q re -3e 0q re -3e|0e -3e 0e 2e 4q rq|3q re 1e 3q re 1e|3e 1e -1e 1e -3q rq|0q 0q. 2e 1e 0e|0e -1e -1q. 1e 3e -1e|1e 0e 0q. 2e 1e 0e|0e -1e -1q. 1e 3e -1e|0w',
      chords: '1|1|5|5|1|5|1|5|1' },
    { id: 'sym40', kind: 'classical', title: 'Symphony No. 40', by: 'Wolfgang Amadeus Mozart', time: '4/4', key: 'Bb',
      tune: '3e 2e|2q 3e 2e 2q 3e 2e|2q 7q rq 7e 6e|5q 5e 4e 3q 3e 2e|1q 1q rq 2e 1e|1q 2e 1e 1q 2e 1e|1q 6q rq 6e 5e|#4q #4e 3e 2q 2e 1e|0q 0h',
      chords: '6|6|6|2|3+|3+|3+|6' },
    { id: 'fifth', kind: 'classical', title: 'Symphony No. 5', by: 'Ludwig van Beethoven', time: '2/4', key: 'Eb',
      tune: 're 2e 2e 2e|0h|re 1e 1e 1e|-1h|re 2e 2e 2e|0e 3e 3e 3e|2e 7e 7e 7e|5h|re 2e 2e 2e|-1e 3e 3e 3e|2e 8e 8e 8e|6h',
      chords: '6|6|3+|3+|6|6|6|6|3+|3+|3+|3+' },
    { id: 'king', kind: 'classical', title: 'In the Hall of the Mountain King', by: 'Edvard Grieg', time: '4/4', key: 'D',
      tune: '-2e -1e 0e 1e 2e 0e 2q|#1e -1e #1q 1e b-1e 1q|-2e -1e 0e 1e 2e 0e 2e 5e|4e 2e 0e 2e 4h|2e #3e #4e 5e 6e #4e 6q|7e #4e 7q 6e #4e 6q|2e #3e #4e 5e 6e #4e 6q|7e #4e 7q 6h|-2e -1e 0e 1e 2e 0e 2q|#1e -1e #1q 1e b-1e 1q|-2e -1e 0e 1e 2e 0e 2e 5e|4e 2e 0e 2e 4h',
      chords: '6|6|6|1|3+|3+|3+|3+|6|6|6|1' },
    { id: 'morning', kind: 'classical', title: 'Morning Mood', by: 'Edvard Grieg', time: '6/8', key: 'F',
      tune: '4e 2e 1e 0e 1e 2e|4e 2e 1e 0e 1s 2s 1s 2s|4e 2e 4e 5e 2e 5e|4e 2e 1e 0q.',
      chords: '1|1|6|1' },
    { id: 'cancan', kind: 'classical', title: 'Can-Can', by: 'Jacques Offenbach', time: '4/4', key: 'C',
      tune: '0h 1e 3e 2e 1e|4q 4q 4e 5e 2e 3e|1q 1q 1e 3e 2e 1e|0e 7e 6e 5e 4e 3e 2e 1e|0h 1e 3e 2e 1e|4q 4q 4e 5e 2e 3e|1q 1q 1e 3e 2e 1e|0e 4e 1e 2e 0h',
      chords: '1/5|1|5|1/5|1/5|1|5|1' },
    { id: 'tell', kind: 'classical', title: 'William Tell Overture', by: 'Gioachino Rossini', time: '2/4', key: 'F',
      tune: '-3s -3s|-3e -3s -3s -3e -3s -3s|0e 1e 2e -3s -3s|-3e -3s -3s 0e 2s 2s|1e -1e -3e -3s -3s|-3e -3s -3s -3e -3s -3s|0e 1e 2e 0s 2s|4q~ 4s 3s 2s 1s|0e 2e 0e',
      chords: '1|1|1|5|1|1|5|1' },
    { id: 'swan', kind: 'classical', title: 'Swan Lake', by: 'Pyotr Ilyich Tchaikovsky', time: '4/4', key: 'G',
      tune: '2h -2e -1e 0e 1e|2q. 0e 2q. 0e|2q. -2e 0e -2e -4e 0e|-2h~ -2e 1e 0e -1e|2h -2e -1e 0e 1e|2q. 0e 2q. 0e|2q. -2e 0e -2e -4e 0e|-2h. rq',
      chords: '6|6|4|2|6|6|4|6' },
    { id: 'lullaby', kind: 'classical', title: 'Brahms’ Lullaby', by: 'Johannes Brahms', time: '3/4', key: 'F',
      tune: '2e 2e|4q. 2e 2q|4h 2e 4e|7q 6q. 5e|5q 4q 1e 2e|3q 1q 1e 2e|3h 1e 3e|6e 5e 4q 6q|7h 0e 0e|7h 5e 3e|4h 2e 0e|3q 4q 5q|4h 0e 0e|7h 5e 3e|4h 2e 0e|3q 2q 1q|0h',
      chords: '1|1|1|1|5|5|5|1|4|1|5|1|4|1|5|1' },
    { id: 'largo', kind: 'classical', title: 'Largo from the New World Symphony', by: 'Antonín Dvořák', time: '4/4', key: 'C',
      tune: '2q. 4e 4h|2q. 1e 0h|1q. 2e 4q. 2e|1w|2q. 4e 4h|2q. 1e 0h|1q 2q 1q. 0e|0w|5q. 7e 7h|6q 4q 5h|5q 7q 6q 4q|5w|2q. 4e 4h|2q 1q 0h|1q. 2e 4q. 2e|1w|2q. 4e 4h|7q. 8e 9h|8q. 7e 8q 5q|7w',
      chords: '1|1|5|5|1|1|5|1|4|6|4/5|6|1|1|5|5|1|1|5|1' },
    { id: 'minuet', kind: 'classical', title: 'Minuet in G', by: 'Christian Petzold', time: '3/4', key: 'G',
      tune: '4q 0e 1e 2e 3e|4q 0q 0q|5q 3e 4e 5e 6e|7q 0q 0q|3q 4e 3e 2e 1e|2q 3e 2e 1e 0e|-1q 0e 1e 2e 0e|1h.|4q 0e 1e 2e 3e|4q 0q 0q|5q 3e 4e 5e 6e|7q 0q 0q|3q 4e 3e 2e 1e|2q 3e 2e 1e 0e|1q 2e 1e 0e -1e|0h.',
      chords: '1|1|4|1|2|1|5|5|1|1|4|1|2|1|5|1' },
    { id: 'surprise', kind: 'classical', title: 'Surprise Symphony', by: 'Joseph Haydn', time: '4/4', key: 'C',
      tune: '0e 0e 2e 2e 4e 4e 2q|3e 3e 1e 1e -1e -1e -3q|0e 0e 2e 2e 4e 4e 2q|7e 7e #3e #3e 4h',
      chords: '1|5|1|2+/5' },
    { id: 'entertainer', kind: 'classical', title: 'The Entertainer', by: 'Scott Joplin', time: '2/4', key: 'C',
      tune: '1s #1s|2s 7e 2s 7e 2s 7s~|7q~ 7s 7s 8s #8s|9s 7s 8s 9e 6s 8e|7q. 1s #1s|2s 7e 2s 7e 2s 7s~|7q~ 7e 5s 4s|#3s 5s 7s 9e 8s 7s 5s|8q. 1s #1s|2s 7e 2s 7e 2s 7s~|7q~ 7s 7s 8s #8s|9s 7s 8s 9e 6s 8e|7q.',
      chords: '1|1|5|1|1|1|2+|5|1|1|5|1' }
  ];

  const KEYS = { C: [60, 0], G: [67, 1], D: [62, 2], F: [65, -1], Bb: [70, -2], Eb: [63, -3], A: [69, 3] };
  // Playing speed in quarter notes a minute, where 90 would sound wrong.
  const BPM = { jingle: 160, row: 100, spider: 100, macdonald: 140, weasel: 130, oldman: 130, skip: 130, mice: 110, dell: 130, alouette: 120, avignon: 120, saints: 160, susanna: 140, bonnie: 120, clementine: 120, yankee: 150, michael: 100, sailor: 130, korobeiniki: 140, sakura: 70, silent: 70, deck: 140, wish: 140, joy: 110, wenceslas: 130, nicholas: 130, merry: 130, hark: 110, faithful: 110, heard: 120, taps: 60, abide: 80, canon: 60, elise: 70, kleine: 130, sym40: 180, fifth: 160, king: 140, morning: 80, cancan: 150, tell: 140, swan: 80, lullaby: 80, largo: 60, minuet: 120, entertainer: 80 };
  // Other names people search for.
  const AKA = { birthday: 'happy birthday to you', twinkle: 'alphabet abc song', korobeiniki: 'tetris', glory: 'battle hymn of the republic john browns body', aura: 'love me tender', ode: 'symphony no 9 ninth', fifth: 'beethovens 5th', tannenbaum: 'o tannenbaum', banner: 'american national anthem usa', america: 'god save the king queen', gifts: 'lord of the dance', noel: 'nowell', faithful: 'adeste fideles', auld: 'new year', heard: 'gloria', grace: 'hymn', entertainer: 'ragtime', largo: 'going home', mice: '3', lullaby: 'cradle song', silent: 'stille nacht', saints: 'jazz', tell: 'lone ranger', cancan: 'orpheus' };
  const pitch = (tonic, step, acc) => tonic + SCALE[SM.mod(step, 7)] + 12 * Math.floor(step / 7) + (acc === '#' ? 1 : acc === 'b' ? -1 : 0);

  function read(src, tonic, words) {
    const notes = [], bars = [], w = words ? words.split(' ') : [];
    let t = 0, tied = false, count = 0;
    for (const bar of src.split('|')) {
      const a = t;
      for (const tok of bar.split(' ')) {
        const m = tok.match(/^(?:r|([#b]?)(-?\d+))([whqes])(\.?)(~?)$/);
        if (!m) throw new Error('Bad note: ' + tok);
        const d = LEN[m[3]] * (m[4] ? 1.5 : 1);
        if (m[2] !== undefined) {
          if (tied) notes[notes.length - 1].d += d;
          else {
            const n = { m: pitch(tonic, +m[2], m[1]), t, d }, syl = w[count++];
            if (syl && syl !== '_') n.w = syl;
            notes.push(n);
          }
          tied = !!m[5];
        }
        t += d;
      }
      bars.push({ t: a, d: t - a });
    }
    return { notes, bars, words: w.length, count };
  }

  // A plain broken-chord backing: one gentle pattern per kind of bar.
  function accompany(chords, tonic, bars, barLen) {
    const out = [], full = bars[0].d < barLen ? bars.slice(1) : bars;
    chords.split('|').forEach((bar, bi) => {
      const parts = bar.split('/'), len = barLen / parts.length, at = full[bi].t, end = at + full[bi].d;
      parts.forEach((c, ci) => {
        const root = +c[0] - 1, low = root > 3 ? root - 7 : root, tone = [pitch(tonic, low), pitch(tonic, low + 2, c[1] === '+' ? '#' : ''), pitch(tonic, low + 4)];
        const pattern = bi === full.length - 1 && parts.length === 1 ? [[0, len]] : len === 4 ? [[0, 1], [1, 1], [2, 1], [1, 1]] : len === 3 && barLen === 3 && bars.six ? [[0, 1.5], [2, 1.5]] : len === 3 ? [[0, 1], [1, 1], [2, 1]] : len === 2 ? [[0, 1], [2, 1]] : [[0, len]];
        let t = at + ci * len;
        for (const [k, d] of pattern) { if (t < end) out.push({ m: tone[k], t, d: Math.min(d, end - t) }); t += d; }
      });
    });
    return out;
  }

  SM.KINDS = [['all', 'All'], ['kids', 'Kids'], ['folk', 'Folk and party'], ['christmas', 'Christmas'], ['classical', 'Classical'], ['hymns', 'Hymns and anthems']];
  SM.SONGS = ROWS.map((r) => {
    const time = r.time.split('/').map(Number), [tonic, ks] = KEYS[r.key], lead = read(r.tune, tonic, r.words), barLen = time[0] * 4 / time[1];
    lead.bars.six = time[1] === 8;
    return { id: r.id, kind: r.kind, title: r.title, by: r.by, time, pickup: lead.bars[0].d < barLen ? lead.bars[0].d : 0, ks, bpm: BPM[r.id] || 90, aka: AKA[r.id] || '', lead: lead.notes, backing: r.back ? read(r.back, tonic).notes : accompany(r.chords, tonic, lead.bars, barLen), check: { barLen, bars: lead.bars, words: lead.words, count: lead.count, chords: r.chords ? r.chords.split('|').length : null } };
  }).sort((a, b) => (a.id === 'birthday' ? -1 : b.id === 'birthday' ? 1 : a.title.localeCompare(b.title)));
})(globalThis);
