/* Pictures for the three print stories, composed from the client's own print artwork
   (doc/P & D's.psd, cut out by tools/story-art/extract.py into assets/img/stories/):
     Under One Moon  the elephant prints: Mama, Papa (with Bird), the little elephant, moon and gold stars
     Dream Atlas     the all-over print: Teddy's aeroplane, Bunny fishing on the moon, Bird, Elephant, clouds
     Hush Hush       the embroidery (Teddy asleep on his cloud) and the sleepy teddies in pyjamas
   Each page keeps its layout from v3 (double page, round vignette, full scene, three vignettes, words as
   the picture); only the pictures changed. The story text comes, unchanged, from stories.js.
   Every picture is an SVG whose <image> pieces sit on the page's paper; x = centre, y = bottom edge. */
(function () {
  var B = 'assets/img/stories/', SZ = window.STORY_SIZES || {};
  function n(v) { return Math.round(v * 10) / 10; }
  function svg(w, h, inner, par) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="' + (par || 'xMidYMid slice') + '" aria-hidden="true">' + inner + '</svg>'; }
  // the paper behind a round vignette (full pages show the page's own paper)
  function paper(w, h, c) { return '<rect class="sky" width="' + w + '" height="' + h + '" fill="' + c + '"/>'; }

  // a piece of the artwork, x = centre, y = bottom edge, w = width
  function pic(name, x, y, w, o) {
    o = o || {};
    var s = SZ[name] || [1, 1], h = w * s[1] / s[0], tr = [];
    if (o.flip) tr.push('translate(' + n(2 * x) + ' 0) scale(-1 1)');
    if (o.rot) tr.push('rotate(' + o.rot + ' ' + n(x) + ' ' + n(y - h / 2) + ')');
    var img = '<image href="' + B + name + '.webp?v=20261209c" x="' + n(x - w / 2) + '" y="' + n(y - h) + '" width="' + n(w) + '" height="' + n(h) + '"' +
      (tr.length ? ' transform="' + tr.join(' ') + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '/>';
    return o.cls ? '<g class="' + o.cls + '"' + (o.delay != null ? ' style="animation-delay:' + o.delay + 's"' : '') + '>' + img + '</g>' : img;
  }
  // the same, centred on x, y
  function at(name, x, y, w, o) { var s = SZ[name] || [1, 1]; return pic(name, x, y + w * s[1] / s[0] / 2, w, o); }
  // a gold star from the elephant prints (six hand-painted ones, k = 1–6)
  function star(x, y, w, k, cls, op) { return at('common/star-' + (k || 1), x, y, w, { cls: cls === undefined ? 'tw' : cls, delay: -n(((x * 7 + y * 3) % 50) / 10), op: op }); }
  // a warm glow behind a star or the moon
  var gid = 0;
  function glow(x, y, r, c, o) { var g = 'gl' + (++gid); return '<defs><radialGradient id="' + g + '"><stop offset="0" stop-color="' + (c || '#e8c77a') + '" stop-opacity="' + (o || .4) + '"/><stop offset="1" stop-color="' + (c || '#e8c77a') + '" stop-opacity="0"/></radialGradient></defs><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + g + ')"/>'; }
  // a soft shadow on the paper, under a character's feet
  function shade(x, y, rx, o) { var g = 'sh' + (++gid); return '<defs><radialGradient id="' + g + '"><stop offset="0" stop-color="#6b5a48" stop-opacity="' + (o || .16) + '"/><stop offset="1" stop-color="#6b5a48" stop-opacity="0"/></radialGradient></defs><ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + n(rx * .14) + '" fill="url(#' + g + ')"/>'; }
  // a scatter of small gold stars, the same every time for a given seed
  function stars(count, x0, y0, x1, y1, seed, min, max) {
    var s = seed, out = '';
    function r() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < count; i++) { var z = r(); out += star(n(x0 + r() * (x1 - x0)), n(y0 + r() * (y1 - y0)), n((min || 14) + z * ((max || 30) - (min || 14))), 1 + Math.floor(r() * 6)); }
    return out;
  }
  // a trail of tiny stars along a curve, as the prints draw a star's path (growing towards the end)
  function trail(p0, p1, p2, p3, count, min, max) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var t = i / (count - 1), u = 1 - t;
      var x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
      var y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
      out += star(n(x), n(y), n(min + (max - min) * t), 1 + (i % 6));
    }
    return out;
  }
  function line(d, c, w, dash) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }

  var W = 1600, H = 900;
  // phones get a portrait cover (600 x 1000) built from the same pieces, so nothing is cut off
  var NARROW = window.innerWidth < 750;

  /* ---------------- Under One Moon: on the elephant prints' paper, the stars come closer ---------------- */
  var MP = '#f6f3ee'; // a vignette's paper, a shade lighter than the page
  var moonS = {
    open: function () {
      if (NARROW) return svg(600, 1000, glow(440, 470, 90, '#c9d2dc', .3) + at('common/moon', 440, 470, 64, { cls: 'bob' }) + stars(9, 50, 430, 550, 610, 3, 12, 24) + shade(235, 918, 160) + pic('moon/mama-baby', 235, 925, 310) + shade(462, 918, 100) + pic('moon/papa', 462, 925, 190, { flip: true }));
      return svg(W, H, glow(800, 320, 150, '#c9d2dc', .3) + at('common/moon', 800, 320, 100, { cls: 'bob' }) + stars(16, 160, 260, 1440, 520, 3, 14, 30) + shade(620, 772, 260) + pic('moon/mama-baby', 620, 780, 480) + shade(1050, 772, 180) + pic('moon/papa', 1050, 780, 320, { flip: true })); },
    pages: [
      { l: 'full', pos: 'tr', art: function () { return svg(W, H, glow(760, 160, 120) + at('common/moon', 760, 160, 96) + stars(12, 140, 60, 900, 380, 11, 14, 30) + shade(520, 842, 330) + pic('moon/mama-baby', 520, 850, 660)); } },
      { l: 'split', big: [1], art: function () { return svg(800, 900, trail([268, 340], [300, 200], [430, 120], [600, 70], 9, 14, 46) + shade(400, 852, 190) + pic('moon/baby', 400, 860, 380)); } },
      { l: 'split', flip: true, art: function () { return svg(800, 900, glow(180, 150, 110) + at('common/moon', 180, 150, 120) + stars(5, 320, 60, 760, 240, 21, 14, 26) + shade(410, 862, 230) + pic('moon/papa', 400, 870, 470)); } },
      { l: 'circle', art: function () { return svg(600, 600, paper(600, 600, MP) + stars(5, 80, 60, 520, 170, 8, 14, 26) + shade(300, 534, 250) + pic('moon/mama-baby', 300, 540, 520)); } },
      { l: 'full', pos: 'tl', mid: [3], art: function () { return svg(W, H, stars(16, 900, 50, 1540, 300, 41, 12, 30) + at('common/moon-small', 1440, 140, 80) + shade(1150, 852, 190) + pic('moon/baby', 1150, 860, 380, { flip: true })); } },
      { l: 'tri', art: function () {
        var b = function (inner) { return svg(400, 400, paper(400, 400, MP) + inner); };
        return [b(stars(3, 40, 40, 360, 120, 5, 12, 20) + pic('moon/mama-baby', 497, 385, 900)), b(pic('moon/family', 167, 438, 1100)), b(stars(3, 40, 40, 360, 110, 9, 12, 20) + pic('moon/baby', 200, 388, 250, { rot: -4 }))];
      } },
      { l: 'type', art: function () { return svg(900, 260, star(150, 140, 36, 3) + star(450, 135, 66, 2) + glow(760, 130, 130, '#e8c77a', .45) + star(760, 130, 130, 1, 'tw2'), 'xMidYMid meet'); } },
      { l: 'type', big: [3], art: function () { return svg(1200, 300, trail([60, 60], [340, 20], [560, 280], [800, 200], 16, 10, 26) + trail([800, 200], [960, 150], [1040, 150], [1080, 210], 4, 26, 32) + glow(1120, 220, 120, '#e8c77a', .45) + star(1120, 220, 110, 1, 'tw2'), 'xMidYMid meet'); } },
      { l: 'split', mid: [1], art: function () { return svg(800, 900, shade(420, 872, 170) + pic('moon/baby-stars', 400, 880, 300)); } },
      { l: 'full', pos: 'bl', art: function () {
        var ring = ''; for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; ring += star(n(1060 + Math.cos(a) * 250), n(520 + Math.sin(a) * 170), 22 + (i % 3) * 10, 1 + (i % 6)); }
        return svg(W, H, glow(1360, 240, 220, '#c9d2dc', .35) + at('common/moon', 1360, 240, 200) + stars(18, 600, 60, 1560, 420, 17, 12, 28) + ring + shade(1060, 812, 170) + pic('moon/baby', 1060, 820, 300));
      } },
      { l: 'spread', art: function () {
        var ring = ''; for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; ring += star(n(800 + Math.cos(a) * 230), n(470 + Math.sin(a) * 230), 20 + (i % 4) * 7, 1 + (i % 6)); }
        return svg(W, H, at('common/moon', 1380, 160, 120) + stars(8, 560, 40, 1300, 180, 29, 12, 24) + '<g class="spin">' + ring + '</g>' + shade(800, 752, 170) + pic('moon/baby', 800, 760, 320, { cls: 'twirl' }));
      } },
      { l: 'full', pos: 't', last: true, art: function () { return svg(W, H, glow(1290, 210, 160, '#c9d2dc', .3) + at('common/moon', 1290, 210, 120) + stars(10, 140, 260, 1500, 520, 9, 12, 26) + glow(790, 520, 60) + star(790, 520, 30, 1, 'tw2') + pic('moon/family', 800, 880, 800)); } }
    ]
  };

  /* ---------------- Dream Atlas: the journey on the all-over print's own paper ---------------- */
  var AP = '#efe7dd'; // the print's paper (the cut-outs are lifted off exactly this colour)
  var atlas = {
    open: function () {
      if (NARROW) return svg(600, 1000, stars(8, 50, 420, 550, 600, 4, 12, 22) + at('atlas/bunny-moon', 430, 520, 190) + trail([30, 930], [90, 870], [140, 830], [200, 800], 7, 8, 18) + at('atlas/teddy-plane', 245, 740, 240, { cls: 'bob' }) + pic('atlas/cloud-moon', 425, 940, 230));
      return svg(W, H, stars(14, 120, 120, 1500, 560, 4, 12, 26) + at('atlas/bunny-moon', 1250, 520, 360) + trail([80, 900], [200, 820], [300, 760], [420, 720], 9, 10, 22) + at('atlas/teddy-plane', 600, 640, 330, { cls: 'bob' }) + pic('atlas/cloud-moon', 1000, 880, 320)); },
    pages: [
      { l: 'split', art: function () { return svg(800, 900, glow(570, 170, 90) + star(570, 170, 56, 1, 'tw2') + stars(4, 120, 80, 760, 260, 3, 12, 22) + pic('atlas/elephant', 400, 870, 430)); } },
      { l: 'split', flip: true, mid: [2], art: function () { return svg(800, 900, stars(5, 80, 60, 760, 200, 13, 12, 22) + pic('atlas/teddy-window', 400, 880, 470)); } },
      { l: 'full', pos: 'tl', big: [0], art: function () { return svg(W, H, at('atlas/cloud-moon', 1400, 200, 300) + trail([260, 880], [480, 820], [720, 700], [900, 560], 12, 10, 24) + at('atlas/teddy-plane', 1090, 500, 380, { cls: 'bob', rot: -6 }) + pic('atlas/cloud-star', 640, 900, 320) + stars(8, 760, 60, 1260, 300, 31, 12, 24)); } },
      { l: 'full', pos: 'r', art: function () { return svg(W, H, stars(14, 80, 60, 980, 360, 7, 12, 26) + pic('atlas/bunny-moon', 420, 840, 440) + pic('atlas/bird-moon', 790, 830, 250)); } },
      { l: 'circle', big: [1], art: function () { return svg(600, 600, paper(600, 600, AP) + stars(4, 60, 60, 540, 140, 19, 12, 20) + at('atlas/teddy-plane', 300, 330, 420) + at('atlas/cloud-plain', 352, 214, 110) + pic('atlas/cloud-plain', 110, 600, 260)); } },
      { l: 'split', flip: true, big: [1], art: function () { return svg(800, 900, stars(5, 60, 60, 760, 220, 23, 12, 22) + '<g class="bob">' + at('atlas/teddy-plane', 400, 470, 400) + pic('atlas/cloud-plain', 320, 600, 300) + pic('atlas/cloud-plain', 540, 590, 240, { flip: true }) + pic('atlas/cloud-plain', 430, 680, 380, { flip: true }) + at('atlas/cloud-plain', 440, 330, 140) + '</g>'); } },
      { l: 'fog', art: function () {
        // clouds drift in from every side; a soft haze swallows the moon
        var c = [[130, 250, 330], [420, 200, 300, 1], [1180, 210, 310], [1470, 290, 330, 1], [80, 540, 320, 1], [1530, 600, 340], [250, 870, 340], [560, 930, 330, 1], [1040, 930, 340], [1340, 880, 330, 1]];
        return svg(W, H, at('common/moon-small', 1300, 140, 70, { op: .35 }) + pic('atlas/teddy-plane', 800, 800, 200, { op: .3 }) + c.map(function (k) { return pic('atlas/cloud-plain', k[0], k[1], k[2], { flip: !!k[3] }); }).join('') + glow(800, 450, 700, '#f6f1ea', .75));
      } },
      { l: 'type', big: [3], art: function () { return svg(900, 300, pic('atlas/cloud-plain', 190, 290, 320) + pic('atlas/cloud-plain', 720, 290, 280, { flip: true }) + glow(452, 60, 90, '#e8c77a', .5) + pic('atlas/cloud-star', 450, 300, 400, { cls: 'tw2' }), 'xMidYMid meet'); } },
      { l: 'full', pos: 'tr', big: [3], art: function () { return svg(W, H, pic('atlas/bunny-moon', 420, 840, 440) + line('M218 400C420 120 820 760 1130 640', '#c9a86a', 2, '1 12') + trail([218, 400], [440, 180], [820, 760], [1110, 646], 14, 9, 14) + glow(1150, 640, 90) + star(1150, 640, 70, 1, 'tw2') + stars(8, 640, 120, 980, 400, 51, 12, 22)); } },
      { l: 'full', pos: 't', art: function () { return svg(W, H, pic('atlas/bunny-moon', 300, 880, 400) + glow(900, 640, 220, '#e8c77a', .3) + line('M120 486C360 360 640 700 900 640', '#e0b864', 3) + star(900, 640, 56, 1, 'tw2') + at('atlas/teddy-plane', 1090, 700, 250, { cls: 'bob', rot: -6 }) + pic('atlas/bird-moon', 1390, 880, 270)); } },
      { l: 'type', big: [1, 2], burst: true, art: function () { return svg(1200, 320, pic('atlas/cloud-plain', 250, 320, 420) + pic('atlas/cloud-plain', 950, 320, 380, { flip: true }) + star(260, 60, 34, 2) + star(960, 50, 40, 3) + star(1100, 200, 26, 4) + star(120, 180, 24, 5) + at('atlas/teddy-plane', 600, 160, 300, { cls: 'bob' }), 'xMidYMid meet'); } },
      { l: 'circle', art: function () { return svg(600, 600, paper(600, 600, AP) + stars(5, 60, 60, 540, 160, 61, 12, 22) + pic('atlas/bunny-moon', 230, 580, 380) + at('atlas/teddy-plane', 440, 300, 220, { rot: -6 })); } },
      { l: 'full', pos: 'tr', art: function () { return svg(W, H, at('atlas/teddy-plane', 760, 300, 170, { cls: 'bob' }) + glow(560, 420, 90) + star(560, 420, 54, 1, 'tw2') + stars(8, 160, 80, 980, 360, 71, 12, 22) + pic('atlas/elephant', 340, 880, 390)); } },
      { l: 'full', pos: 't', last: true, art: function () { return svg(W, H, stars(16, 100, 300, 1520, 640, 83, 12, 26) + pic('atlas/cloud-moon', 780, 820, 440) + trail([1560, 640], [1480, 690], [1420, 700], [1360, 710], 6, 10, 18) + at('atlas/teddy-plane', 1220, 700, 240, { cls: 'bob' }) + pic('atlas/bird-moon', 300, 880, 250)); } }
    ]
  };

  /* ---------------- Hush Hush: the embroidery and the sleepy teddies, the paper dimming page by page ---------------- */
  var HP = '#fbf8f3'; // a vignette's paper
  var hush = {
    open: function () {
      if (NARROW) return svg(600, 1000, at('hush/star-a', 455, 480, 44, { cls: 'tw2' }) + at('hush/star-a', 515, 430, 30, { cls: 'tw2', delay: -1.4 }) + pic('hush/bear-cloud', 300, 930, 430));
      return svg(W, H, at('hush/star-a', 1040, 330, 64, { cls: 'tw2' }) + at('hush/star-a', 1150, 250, 44, { cls: 'tw2', delay: -1.4 }) + pic('hush/bear-cloud', 800, 870, 640)); },
    pages: [
      { l: 'full', pos: 'l', art: function () { return svg(W, H, glow(1300, 170, 120, '#c9d2dc', .3) + at('common/moon', 1300, 170, 110) + stars(8, 760, 80, 1520, 360, 2, 12, 24) + trail([1560, 440], [1480, 470], [1420, 500], [1360, 520], 6, 10, 18) + at('atlas/teddy-plane', 1160, 560, 360, { cls: 'bob' }) + pic('hush/cloud-1', 900, 860, 340) + pic('hush/cloud-1', 1430, 860, 260, { flip: true })); } },
      { l: 'circle', art: function () { return svg(600, 600, paper(600, 600, HP) + at('common/moon-small', 470, 130, 64) + stars(4, 60, 60, 420, 200, 12, 12, 20) + shade(300, 540, 120) + pic('hush/teddy-awake', 300, 548, 250)); } },
      { l: 'split', mid: [2, 3], art: function () { return svg(800, 900, trail([170, 420], [220, 300], [360, 260], [420, 340], 7, 10, 20) + trail([640, 420], [600, 300], [470, 250], [440, 330], 6, 10, 18) + shade(400, 690, 200) + pic('hush/teddy-paws', 400, 700, 360)); } },
      { l: 'type', art: function () { return svg(600, 280, star(170, 70, 26, 3) + star(440, 50, 32, 2) + pic('hush/teddy-hug', 300, 276, 150), 'xMidYMid meet'); } },
      { l: 'split', flip: true, big: [3], art: function () { return svg(800, 900, pic('hush/cloud-1', 170, 780, 170, { cls: 'grow g1' }) + pic('hush/cloud-1', 360, 690, 280, { cls: 'grow g2', flip: true }) + pic('hush/cloud-1', 480, 560, 420, { cls: 'grow g3' }) + glow(640, 200, 60) + star(640, 200, 34, 1, 'tw2')); } },
      { l: 'full', pos: 't', art: function () { return svg(W, H, stars(10, 200, 280, 1400, 520, 23, 12, 22) + '<g class="sway">' + pic('hush/cloud-1', 620, 880, 440) + pic('hush/cloud-1', 980, 880, 440, { flip: true }) + pic('hush/teddy-burrow', 800, 700, 290) + pic('hush/cloud-1', 800, 900, 480) + '</g>'); } },
      { l: 'split', art: function () { return svg(800, 900, glow(300, 260, 90) + star(300, 260, 62, 1, 'tw2') + glow(540, 200, 80) + star(540, 200, 50, 2, 'tw2') + shade(400, 792, 150) + pic('hush/teddy-peek', 400, 800, 290)); } },
      { l: 'verse', art: function () { return svg(W, 200, stars(22, 0, 20, W, 120, 37, 10, 22) + pic('hush/cloud-1', 160, 220, 340) + pic('hush/cloud-1', 1440, 220, 320, { flip: true }), 'xMidYMid slice'); } },
      { l: 'sway', art: function () { return svg(W, H, stars(14, 100, 260, 1500, 560, 47, 12, 24) + '<g class="sway">' + pic('hush/bear-cloud', 800, 880, 680) + '</g>'); } },
      { l: 'split', flip: true, art: function () { return svg(800, 900, glow(580, 230, 80) + star(580, 230, 44, 1, 'tw2') + stars(5, 80, 80, 700, 320, 53, 10, 20) + pic('hush/cloud-1', 290, 840, 400) + pic('hush/cloud-1', 520, 840, 400, { flip: true }) + pic('hush/teddy-curl', 400, 700, 260) + pic('hush/cloud-1', 400, 870, 420)); } },
      { l: 'full', pos: 'tl', art: function () { return svg(W, H, glow(1300, 280, 90) + star(1300, 280, 60, 1, 'tw2') + star(1430, 370, 40, 3, '', .4) + glow(1170, 440, 120, '#f3efe8', .18) + at('atlas/teddy-plane', 1170, 440, 160, { op: .6, cls: 'bob' }) + '<circle cx="1050" cy="600" r="9" fill="#f3efe8" opacity=".5"/><circle cx="1090" cy="550" r="14" fill="#f3efe8" opacity=".5"/>' + pic('hush/cloud-1', 860, 880, 420) + pic('hush/cloud-1', 1140, 880, 420, { flip: true }) + pic('hush/teddy-sleep', 1000, 760, 290) + pic('hush/cloud-1', 1000, 900, 440)); } },
      { l: 'end', last: true, art: function () { return svg(W, H, stars(8, 200, 120, 1400, 640, 67, 10, 18) + glow(800, 300, 160, '#e8c77a', .35) + star(800, 300, 70, 1, 'tw2')); } }
    ]
  };

  window.STORY_ART = {
    moon: { scenes: moonS, paper: '#f0ece5' },
    atlas: { scenes: atlas, paper: AP },
    // Hush Hush grows darker page by page: warm cream, through the brand's taupe, to olive night
    hush: { scenes: hush, shades: ['#f6f2ec', '#f4efe8', '#f1ebe3', '#ede6dd', '#e8e0d5', '#e2d8cc', '#d6c9bc', '#c4b3a7', '#ac998e', '#8f7d73', '#736358', '#5c4f45', '#483e36', '#38302a'] },
    open: { moon: moonS.open, atlas: atlas.open, hush: hush.open }
  };
})();
