// Our own landscape: Peyto Lake in Alberta, traced by hand from our own photo, with a silhouette on the ledge.
// Everything is drawn here as shapes, so it is sharp at any size and there is no picture to keep.
//
// Units are the pixels of the photo (1125 x 2000). A tall screen shows the photo's own view; a wide one shows more of the
// mountains to both sides, which are made up. Each layer is a canvas: red = tone (0 dark .. 255 light, the page colors it),
// blue = open water, alpha = where the layer is. depth = how far it moves, 1 = the ledge.
// who = 'two' (the couple), 'one' (one person, pointing) or 'graves' (two tombstones in their place; gives only the ledge).
function landscape(width, height, tall, who = 'two') {
  const view = landscape.view(tall);
  const room = .035, area = {x:view.x - view.w*room,y:view.y - view.h*room,w:view.w*(1+2*room),h:view.h*(1+2*room)};   // a little more than is shown, to have room to move
  // The ledge and its trees are drawn for a wider view on a wide screen, so that they stay in the same place on it
  const own = tall ? view : {x:-790,y:425,w:2480}, near = {x:own.x - own.w*room,w:own.w*(1+2*room)}, place = g => { const k = view.w/own.w; g.translate(view.x,view.y); g.scale(k,k); g.translate(-own.x,-own.y); };
  const W = Math.round(width*(1+2*room)), H = Math.round(height*(1+2*room)), scale = W/area.w;
  let seed = 1; const rnd = (a = 0,b = 1) => { seed = (seed*16807)%2147483647; return a + (b-a)*seed/2147483647; };
  const tone = (v,a = 1,water = 0) => `rgba(${Math.round(Math.max(0,Math.min(1,v))*255)},0,${water ? 255 : 0},${a})`;
  const layer = (depth,draw,start) => { if (who == 'graves' && depth < 1) return null; const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.scale(scale,scale); g.translate(-area.x,-area.y); g.lineJoin = g.lineCap = 'round'; seed = start; draw(g); return {canvas:c,depth}; };
  const fade = (g,y0,y1,...stops) => { const f = g.createLinearGradient(0,y0,0,y1); stops.forEach((s,i) => f.addColorStop(i/(stops.length-1),Array.isArray(s) ? tone(...s) : tone(s))); return f; };
  const poly = (g,p,close = true) => { g.beginPath(); p.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); if (close) g.closePath(); };
  const pairs = (...n) => { const o = []; for (let i = 0; i < n.length; i += 2) o.push([n[i],n[i+1]]); return o; };
  const at = (p,x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x < p[i][0]) return p[i-1][1] + (p[i][1]-p[i-1][1])*(x-p[i-1][0])/(p[i][0]-p[i-1][0]); return p[p.length-1][1]; };
  // Breaks straight lines into small random steps
  const rough = (p,size,times = 3) => { for (let k = 0; k < times; k++) { const o = [p[0]]; for (let i = 1; i < p.length; i++) { const [a,b] = [p[i-1],p[i]], l = Math.hypot(b[0]-a[0],b[1]-a[1]); if (l > 5) o.push([(a[0]+b[0])/2 + rnd(-.5,.5)*Math.min(size,l*.25),(a[1]+b[1])/2 + rnd(-1,1)*Math.min(size,l*.16)]); o.push(b); } p = o; size *= .6; } return p; };
  // A smooth closed curve through points
  const curve = (g,p) => { const n = p.length, q = i => p[(i+n)%n]; g.beginPath(); g.moveTo(...p[0]); for (let i = 0; i < n; i++) { const [a,b,c,d] = [q(i-1),q(i),q(i+1),q(i+2)]; g.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]); } g.closePath(); };

  // ---- Mountains. ridge = the outline, left to right. The light comes from the valley, so faces to its side are lighter
  function range(g,ridge,o) {
    const line = rough(ridge,o.rough || 5), end = [[ridge[ridge.length-1][0],o.bottom],[ridge[0][0],o.bottom]];
    g.save(); poly(g,[...line,...end]); g.fillStyle = fade(g,o.top,o.bottom,...o.tones); g.fill(); g.clip();
    const tops = ridge.map((p,i) => i > 0 && i < ridge.length-1 && p[1] < ridge[i-1][1] && p[1] <= ridge[i+1][1] ? i : -1).filter(i => i >= 0);
    const low = i => { let j = i; while (j > 0 && ridge[j-1][1] > ridge[j][1]) j--; return ridge[j]; }, high = i => { let j = i; while (j < ridge.length-1 && ridge[j+1][1] > ridge[j][1]) j++; return ridge[j]; };
    const down = (x,y,drift,to) => { const p = [[x,y]]; while (y < to) { const s = rnd(14,34)*o.size; y += s; x += drift*s + rnd(-.55,.55)*s; p.push([x,y]); } return p; };
    for (const i of tops) { if (rnd() > (o.some || 1)) continue; const [x,y] = ridge[i], side = q => o.face && Math.abs(q[0]-x) > o.face ? [x + Math.sign(q[0]-x)*o.face,at(ridge,x + Math.sign(q[0]-x)*o.face)] : q, left = side(low(i)), right = side(high(i)), deep = y + (o.bottom-y)*rnd(.62,.85)*(o.reach || 1), sun = x < o.light ? 1 : -1;
      const spine = down(x,y,.22*sun,deep), foot = spine[spine.length-1], edge = q => { const n = 11, p = [q]; for (let k = 1; k <= n; k++) { const u = k/n; p.push([q[0] + (foot[0]-q[0])*Math.pow(u,1.7) + rnd(-1,1)*11*o.size*(1-u),q[1] + (foot[1]-q[1])*u + rnd(-7,7)*o.size]); } return p; }, a = edge(left), b = edge(right);
      const dark = sun > 0 ? a : b, lit = sun > 0 ? b : a;
      poly(g,[...spine,...dark.reverse()]); g.fillStyle = fade(g,y,deep,[o.dark,o.shade],[o.dark,o.shade*.75],[o.dark,0]); g.fill();
      poly(g,[...spine,...lit.reverse()]); g.fillStyle = fade(g,y,deep,[o.pale,o.glow],[o.pale,o.glow*.5],[o.pale,0]); g.fill();
      for (let k = 0; k < (o.ribs || 3); k++) { const u = rnd(.12,.75), s = spine[Math.floor(u*(spine.length-1))], w = rnd(14,46)*o.size, h = rnd(40,130)*o.size, d = rnd() < .5 ? -1 : 1;         // smaller ribs on its faces
        poly(g,rough([[s[0],s[1]],[s[0]+d*w,s[1]+h*.55],[s[0]+d*w*.7,s[1]+h],[s[0]+d*w*.1,s[1]+h*.7]],6*o.size,2)); g.fillStyle = tone(d*sun < 0 ? o.dark : o.pale,(d*sun < 0 ? o.shade : o.glow)*.55); g.fill(); } }
    if (o.strata) for (let k = 0; k < o.strata; k++) { const x = rnd(Math.max(area.x-80,ridge[0][0]),Math.min(area.x+area.w,ridge[ridge.length-1][0])), y0 = at(ridge,x), y = y0 + rnd(12,(o.bottom-y0)*.62), l = rnd(30,150)*o.size, p = [];                 // the slanted beds of rock
      for (let u = 0; u <= 1; u += .125) p.push([x + l*u,y - l*u*o.dip + rnd(-1.6,1.6)]); poly(g,p,false); g.lineWidth = rnd(.8,2.6)*o.size; g.strokeStyle = tone(rnd() < .6 ? o.dark : o.pale,rnd(.10,.30)); g.stroke(); }
    for (const [x0,y0,x1,y1,w] of o.snow || []) { const n = 9, up = [], under = []; for (let i = 0; i <= n; i++) { const u = i/n, t = w*Math.sin(Math.PI*Math.pow(u,.8)), x = x0 + (x1-x0)*u, y = y0 + (y1-y0)*u + rnd(-1,1)*w*.22; up.push([x,y - t*rnd(.25,.6)]); under.push([x + rnd(-2,2),y + t*rnd(.3,.75)]); }
      poly(g,[...up,...under.reverse()]); g.fillStyle = tone(o.white,.92); g.fill(); }
    if (o.caps) for (let k = 0; k < o.caps; k++) { const x = rnd(ridge[0][0],ridge[ridge.length-1][0]), y0 = at(ridge,x), y = y0 + 3 + o.capsDown*Math.pow(rnd(),2), l = rnd(8,30)*o.size, w = rnd(1,3.2)*o.size, d = -(o.dip || .1)*rnd(.6,1.8);
      poly(g,[[x,y],[x + l*.5,y + l*.5*d - w],[x + l,y + l*d],[x + l*.45,y + l*.5*d + w]]); g.fillStyle = tone(o.white,rnd(.35,.85)); g.fill(); }
    g.restore();
  }
  // ---- Trees. Small ones for the forests, a big one with boughs and twigs for the front
  function tree(g,x,y,h,v,a = 1) { const w = h*rnd(.13,.19), n = Math.max(3,Math.min(9,Math.round(h/7))), lean = rnd(-.02,.02)*h; g.beginPath(); g.moveTo(x + lean,y - h);
    for (let i = 1; i <= n; i++) { const u = i/n, r = w*Math.pow(u,.8)*rnd(.78,1.15); g.lineTo(x + r + lean*(1-u),y - h*(1-u)); g.lineTo(x + r*.50,y - h*(1-u) - h/n*.10); }
    for (let i = n; i >= 1; i--) { const u = i/n, r = w*Math.pow(u,.8)*rnd(.78,1.15); g.lineTo(x - r*.50,y - h*(1-u) - h/n*.10); g.lineTo(x - r + lean*(1-u),y - h*(1-u)); }
    g.closePath(); g.fillStyle = tone(v,a); g.fill(); }
  function spruce(g,x,y,h,v,wide = .19) { g.fillStyle = tone(v); poly(g,[[x-h*.001,y-h*.997],[x+h*.001,y-h*.997],[x+h*.013,y],[x-h*.013,y]]); g.fill();
    const tuft = (x,y,l,a) => { const c = Math.cos(a), s = Math.sin(a), b = l*.27; g.beginPath(); g.moveTo(x - s*b,y + c*b); g.quadraticCurveTo(x + c*l*.5 - s*b,y + s*l*.5 + c*b,x + c*l,y + s*l); g.quadraticCurveTo(x + c*l*.4 + s*b,y + s*l*.4 - c*b,x + s*b,y - c*b); g.fill(); };
    for (let d = h*.004; d < h*.93; d += h*(.0052 + .0062*d/h)) for (const side of [-1,1]) { const k = d/h; if (rnd() < .07) continue; const r = h*wide*Math.pow(k,.78)*rnd(.55,1.12), y0 = y - h + d + rnd(-.006,.006)*h, fall = rnd(.10,.42)*(.45 + k), size = h*(.009 + .031*k);
      g.beginPath(); g.moveTo(x,y0 - size*.32); g.quadraticCurveTo(x + side*r*.5,y0 + r*fall*.35,x + side*r,y0 + r*fall*.6); g.quadraticCurveTo(x + side*r*.45,y0 + r*fall*.7 + size*.2,x,y0 + size*.32); g.fill();
      for (let u = 0; u <= 1; u += h*.0062/Math.max(r,h*.01)) { const X = x + side*r*u, Y = y0 + r*fall*u*(1.4 - .8*u), l = size*(1.1 - .7*u); tuft(X,Y,l,side > 0 ? rnd(.05,.95) : Math.PI - rnd(.05,.95)); if (rnd() < .3) tuft(X,Y,l*.6,(side > 0 ? 0 : Math.PI) - side*rnd(.1,.5)); } } }
  // Folds of a slope, the back one first: each is dark at its tree line and lighter below, as if haze lay between them
  function folds(g,list) { for (const [edge,y,o] of list) { const line = rough(edge,4), x0 = Math.max(area.x-30,edge[0][0]), x1 = Math.min(area.x+area.w+30,edge[edge.length-1][0]); poly(g,[...line,...below(edge,y).reverse()]); g.fillStyle = fade(g,o.top,o.bottom,...o.tones); g.fill();
    for (let x = x0; x < x1; x += o.h*rnd(.16,.42)) { const y = at(line,x), k = Math.max(0,Math.min(1,(y-o.top)/(o.bottom-o.top)))*(o.tones.length-1), i = Math.min(o.tones.length-2,Math.floor(k)); tree(g,x,y + o.h*.25,o.h*rnd(.55,1.25)*(rnd() < .08 ? 1.4 : 1),o.tones[i] + (o.tones[i+1]-o.tones[i])*(k-i)); }
    for (let i = 0; i < o.more; i++) { const x = rnd(x0,x1), y = at(line,x) + o.h*.5 + rnd(0,1)*o.deep, k = (y-at(line,x))/o.deep; tree(g,x,y,o.h*rnd(.7,1.2),o.dark,.50*(1-k)); } } }

  // ---- Outlines from the photo; left of 0 and right of 1125 they are made up
  const Massif = pairs(-1000,760, -905,702, -860,722, -800,690, -752,652, -725,668, -690,664, -640,712, -585,742, -540,706, -500,660, -462,622, -440,744, -405,738, -372,756, -330,750, -290,768, -245,776, -205,752, -160,727, -146,729, -128,737, -96,754, -48,750, -18,722, 0,706, 22,705, 32,709, 46,726, 65,727, 75,737, 84,736, 102,716, 117,718, 131,735, 147,735, 152,727, 190,711, 201,712, 212,725, 227,734, 242,745, 256,759, 282,759, 295,770, 302,780, 309,792, 320,800, 329,817, 335,832, 341,853, 351,882, 367,920, 397,965, 440,1010, 500,1050, 570,1090);
  const Second = pairs(250,850, 295,838, 329,822, 350,825, 370,820, 402,807, 415,819, 430,830, 452,845, 465,850, 482,875, 500,900, 515,912, 537,937, 555,960, 582,980, 617,1007, 650,1025, 700,1043, 750,1062, 800,1079, 850,1090, 960,1104);
  const Far = pairs(440,960, 500,925, 511,908, 520,904, 526,912, 533,930, 560,962, 578,970, 590,972, 615,982, 640,991, 652,988, 670,983, 684,987, 700,980, 716,984, 730,978, 744,968, 755,964, 772,968, 786,975, 800,979, 830,985, 900,1000, 1000,1010);
  const Right = pairs(660,1032, 700,1022, 735,1010, 765,990, 790,975, 815,968, 840,962, 858,950, 870,943, 877,951, 886,945, 895,938, 905,946, 918,942, 930,945, 945,947, 957,940, 967,934, 982,939, 1000,947, 1010,943, 1020,948, 1037,934, 1052,937, 1062,945, 1072,933, 1082,942, 1102,928, 1125,930, 1150,906, 1172,914, 1196,898, 1215,878, 1228,885, 1250,866, 1268,874, 1300,898, 1322,892, 1345,900, 1378,874, 1404,858, 1418,864, 1440,853, 1462,868, 1492,890, 1514,884, 1540,896, 1576,872, 1604,858, 1626,866, 1670,888, 1720,878, 1850,890)
    .map(([x,y]) => { const u = Math.max(0,Math.min(1,(x-765)/150)); return [x,1010 - (1010-y)*(1 + .5*u*u*(3-2*u))]; });                                   // half as high again as in the photo, where the wide lens made it small
  const Hills = pairs(690,1062, 750,1050, 800,1040, 850,1026, 900,1016, 950,1012, 1000,1000, 1060,990, 1125,976, 1200,972, 1290,962, 1380,948, 1480,942, 1600,930, 1720,924, 1850,914);
  const Foothill = pairs(790,1085, 850,1056, 878,1038, 925,1033, 950,1024, 1000,1018, 1060,1012, 1125,1004, 1200,1006, 1290,1000, 1370,990, 1500,984, 1640,970, 1850,958);
  const Slope = pairs(-1000,800, -860,822, -700,842, -560,852, -420,880, -300,894, -180,916, -80,922, 0,926, 55,927, 100,952, 200,980, 270,1007, 350,1030, 450,1060, 600,1090, 700,1098, 820,1101, 960,1100, 1125,1094, 1300,1072, 1500,1046, 1700,1012, 1850,990);
  const Shore = pairs(-620,1500, -540,1466, -450,1428, -350,1386, -262,1346, -170,1318, -80,1297, 0,1279, 60,1262, 109,1249, 165,1241, 219,1230, 260,1223, 292,1214, 316,1204, 339,1191, 362,1181, 386,1174, 440,1168, 495,1165, 545,1162, 589,1159, 612,1152, 630,1144, 648,1140, 665,1139, 677,1142, 681,1150, 684,1160, 704,1173, 735,1179, 766,1183, 800,1187, 833,1192);
  const Lake = [...Shore,...pairs(826,1200, 812,1210, 798,1226, 784,1242, 780,1255, 784,1267, 798,1282, 813,1296, 834,1312, 834,1420, 400,1560, 0,1640, -420,1660, -640,1560)];
  const Ridge = pairs(-1000,1318, -860,1332, -720,1372, -600,1418, -500,1466, -400,1506, -300,1530, -200,1540, -100,1536, 0,1514, 50,1494, 100,1464, 160,1432, 219,1405, 292,1384, 386,1353, 440,1330, 495,1303, 540,1281, 584,1272, 620,1277, 652,1288, 700,1306, 740,1322, 775,1322, 808,1315, 917,1312, 1000,1306, 1125,1296, 1300,1262, 1500,1214, 1700,1158, 1850,1120);
  const below = (p,y) => [[p[0][0],y],[p[p.length-1][0],y]];

  return [
    layer(.03,g => {                                                                                                  // long flat clouds
      const cloud = (x,y,l,h,v,a) => { const up = [], n = 14; for (let i = 0; i <= n; i++) { const u = i/n; up.push([x + l*u,y - h*Math.pow(Math.sin(Math.PI*u),.8)*(.8 + .22*Math.sin(u*9 + l))]); } const f = g.createLinearGradient(0,y-h,0,y+h*.45); f.addColorStop(0,tone(v,a)); f.addColorStop(1,tone(v,0));
        curve(g,[...up,[x + l*.8,y + h*.20],[x + l*.5,y + h*.32],[x + l*.2,y + h*.18]]); g.fillStyle = f; g.fill(); };
      for (let i = 0; i < (tall ? 15 : 24); i++) { const u = rnd(), y = view.y + (900-view.y)*(.06 + .92*u), l = (tall ? 330 : 520)*rnd(.5,1.5)*(1.2 - .5*u); cloud(area.x + rnd(-.15,.95)*area.w,y,l,rnd(12,30)*(1.25 - .6*u),.62 + .25*u,rnd(.16,.42)); } },77),
    layer(.07,g => range(g,Far,{top:900,bottom:1130,tones:[.60,.74,.82],dark:.50,pale:.88,white:1,shade:.55,glow:.45,size:.42,light:690,ribs:3,caps:26,capsDown:18,rough:3}),5),
    layer(.12,g => range(g,Right,{top:740,bottom:1150,tones:[.43,.56,.74],dark:.32,pale:.78,white:.97,shade:.55,glow:.42,size:.9,light:700,ribs:6,caps:130,capsDown:70,strata:320,dip:-.16,rough:5,reach:.62,some:.75,face:38}),21),
    layer(.145,g => { folds(g,[[Hills,1240,{top:905,bottom:1130,tones:[.42,.50,.62],h:6,more:1500,deep:60,dark:.38}],[Foothill,1240,{top:950,bottom:1130,tones:[.35,.42,.52],h:7,more:1500,deep:60,dark:.32}]]);           // the hills below it
      for (const [x,y,l] of [[748,1047,62],[812,1058,20]]) { g.beginPath(); g.ellipse(x + l/2,y,l/2,1.7,0,0,7); g.fillStyle = tone(.93); g.fill(); } },12),                       // ponds and the river far away
    layer(.17,g => { const rock = {bottom:1150,dark:.20,white:.95,shade:.55,ribs:7,strata:190,dip:.21,reach:.72};
      range(g,Second,{...rock,top:805,tones:[.36,.46,.60],pale:.68,glow:.40,size:.9,light:900,strata:150,caps:14,capsDown:26,rough:5,snow:[[298,846,352,828,9],[302,858,372,832,8],[304,872,398,824,13],[322,880,412,816,9],[352,868,418,824,6],[372,862,396,848,4],[432,858,414,892,5],[452,850,466,856,4],[560,985,588,1006,4],[528,945,540,960,3]]});
      range(g,Massif,{...rock,top:620,tones:[.30,.41,.58],pale:.62,glow:.36,size:1.15,light:900,strata:520,caps:75,capsDown:75,rough:6,
        snow:[[0,740,20,714,9],[8,762,20,742,6],[135,806,205,789,7],[152,812,190,800,4],[218,818,262,792,5],[250,808,303,792,7],[236,794,264,783,5],[262,782,300,772,5],[226,774,236,786,4],[210,744,222,730,5],[56,836,70,824,4],[108,828,116,846,3],[178,842,202,864,4],
          [-470,690,-412,650,11],[-455,712,-380,682,8],[-440,744,-345,702,9],[-520,722,-478,694,7],[-760,700,-706,680,9],[-770,726,-690,700,8],[-186,764,-130,748,6],[-176,786,-104,772,5],[-318,790,-270,776,5],[-880,748,-820,722,6]]}); },33),
    layer(.27,g => {                                                                                                  // the valley: forest down to the lake
      folds(g,[[Slope,1640,{top:810,bottom:1200,tones:[.27,.33,.42,.44],h:9,more:4200,deep:120,dark:.25}],[pairs(-1000,905, -820,930, -640,985, -500,1000, -340,1040, -190,1046, -40,1052, 60,1060, 170,1096, 290,1122, 420,1138, 560,1146, 700,1141, 860,1138, 1010,1128, 1180,1120, 1360,1092, 1560,1080, 1850,1036),1640,{top:900,bottom:1250,tones:[.23,.28,.36,.38],h:11,more:3600,deep:120,dark:.20}],[pairs(-1000,1050, -840,1066, -700,1118, -560,1142, -420,1190, -280,1206, -150,1210, -30,1196, 60,1186, 150,1206, 230,1222, 300,1216, 367,1180, 480,1172, 700,1168, 800,1178, 850,1196, 960,1188, 1100,1196, 1260,1170, 1440,1164, 1640,1118, 1850,1100),1640,{top:1050,bottom:1500,tones:[.19,.23,.29,.30],h:14,more:2400,deep:110,dark:.16}]]);
      const shore = rough(Shore,3,2); curve(g,Lake); g.lineWidth = 3; g.strokeStyle = tone(.50); g.stroke(); g.save(); curve(g,Lake); g.fillStyle = fade(g,1140,1560,[.90,1,1],[.80,1,1],[.70,1,1],[.62,1,1]); g.fill(); g.clip();
      g.filter = `blur(${2.2*scale}px)`; const mirror = (p,k,v,a) => { const q = p.map(([x,y]) => { const s = at(Shore,x); return [x,s + (s-y)*k]; }); poly(g,[...q,...p.slice().reverse().map(([x]) => [x,at(Shore,x)-20])]); g.fillStyle = tone(v,a,1); g.fill(); };   // the mountains and the forest in the water
      mirror(rough([...Massif.filter(p => p[0] > -700 && p[1] < 818).slice(0,-1),...Second.slice(2,-3),[800,1130],[838,1194]],8),.41,.52,.62); g.filter = `blur(${1.1*scale}px)`; mirror(rough(shore.map(([x,y]) => [x,y - 6 - rnd(0,7)]),3,1),1,.52,.55); g.filter = 'none';
      for (let i = 0; i < 90; i++) { const x = rnd(-400,860), y = 1160 + 380*Math.pow(rnd(),.8), l = rnd(14,90)*(.4 + (y-1150)/300); g.beginPath(); g.ellipse(x,y,l,rnd(.5,1.5),0,0,7); g.fillStyle = tone(rnd() < .65 ? .96 : .5,rnd(.06,.24),1); g.fill(); }
      g.restore(); },11),
    layer(.45,g => folds(g,[[Ridge,2000,{top:1270,bottom:1560,tones:[.13,.17,.24,.28],h:26,more:1100,deep:110,dark:.11}],[pairs(-1000,1440, -800,1462, -620,1520, -440,1580, -260,1612, -60,1606, 120,1560, 280,1500, 420,1470, 560,1440, 680,1424, 820,1440, 960,1424, 1120,1408, 1300,1366, 1500,1330, 1700,1262, 1850,1230),2000,{top:1380,bottom:1680,tones:[.105,.14,.20,.24],h:36,more:600,deep:110,dark:.09}],[pairs(-1000,1560, -760,1590, -500,1660, -200,1690, 60,1660, 260,1610, 460,1592, 640,1560, 860,1572, 1100,1528, 1350,1480, 1600,1420, 1850,1370),2000,{top:1500,bottom:1800,tones:[.085,.12,.17,.20],h:58,more:240,deep:110,dark:.075}]]),42),
    layer(.70,g => { place(g); const ground = tall ? pairs(-100,1690, 200,1720, 420,1765, 640,1800, 860,1760, 1250,1680) : pairs(-900,1560, -620,1640, -350,1690, 60,1725, 420,1740, 800,1715, 1150,1660, 1500,1590, 1850,1500);                      // taller spruces on the slope below
      poly(g,[...ground,...below(ground,2100).reverse()]); g.fillStyle = tone(.07); g.fill();
      for (let x = ground[0][0]; x < ground[ground.length-1][0]; x += rnd(12,46)) { const c = tall ? 560 : 430, open = Math.min(1,Math.abs(x-c)/(tall ? 460 : 900)); spruce(g,x,at(ground,x) + 24,rnd(90,175) + 150*open*open*rnd(.5,1.1),.060 + rnd(-.012,.016),.17); } },19),
    layer(1,g => { place(g);                                                                                                    // the ledge, the spruces around the view, and the people
      const ground = tall ? pairs(-100,1716, 60,1730, 180,1741, 330,1750, 420,1772, 500,1812, 590,1850, 700,1896, 820,1920, 930,1900, 1040,1866, 1250,1810) : pairs(-900,1612, -640,1650, -420,1668, -200,1684, -60,1690, 90,1692, 190,1706, 270,1738, 350,1762, 440,1800, 560,1836, 760,1850, 960,1826, 1130,1790, 1300,1742, 1480,1694, 1850,1620);
      poly(g,[...rough(ground,9),...below(ground,2200).reverse()]); g.fillStyle = tone(0); g.fill();
      for (let i = 0; i < 46; i++) { const x = rnd(near.x,near.x+near.w), y = at(ground,x), w = rnd(8,34), h = w*rnd(.3,.62); poly(g,rough([[x-w,y+5],[x-w*.7,y-h*.6],[x-w*.1,y-h],[x+w*.6,y-h*.7],[x+w,y+5]],4,1)); g.fill(); }                    // rocks
      g.lineWidth = 1.5; g.strokeStyle = tone(0); for (let i = 0; i < (tall ? 420 : 900); i++) { const x = rnd(near.x,near.x+near.w), y = at(ground,x) + 3, h = rnd(5,19)*(Math.sin(x*.021) + Math.sin(x*.0083 + 2) > -.2 ? 1 : .35), l = rnd(-.5,.5)*h; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x + l*.2,y - h*.6,x + l,y - h); g.stroke(); }   // grass
      for (const [x,h,w] of tall ? [[-34,820,.20],[44,560,.19],[118,250,.2],[1128,1230,.19],[1018,900,.19],[1072,620,.2],[930,470,.19],[868,250,.2]] : [[-800,960,.19],[-716,700,.19],[-650,480,.2],[-560,560,.18],[-478,270,.2],[-420,150,.21],[1690,1130,.19],[1590,850,.19],[1510,980,.18],[1430,610,.2],[1352,440,.19],[1262,250,.2],[1200,130,.21]]) spruce(g,x,at(ground,x) + 14,h,0,w);
      const me = tall ? {x:262,y:1752,h:505} : {x:-20,y:1694,h:440}, two = who != 'one', k = two ? (tall ? .31 : .27) : me.h/1742; g.save(); g.translate(me.x + (two ? (tall ? 62 : 25) : 0),me.y - (two ? (tall ? 118 : 12) : 0)); g.scale(k,k); g.translate(...(two ? [-690,-1300] : [-500,-1810])); g.fillStyle = tone(0); ({two:couple,one:silhouette,graves})[who](g); g.restore(); },63),
  ].filter(Boolean);

  // Traced from a photo (1280 wide) down to the hips: seen from behind, sitting
  function couple(g) {
    curve(g,pairs(330,430, 318,400, 316,372, 309,348, 322,330, 336,318, 320,298, 304,270, 293,236, 289,205, 293,180, 303,155, 320,132, 345,112, 375,98, 400,90, 414,80, 430,74, 445,79, 462,79, 483,86, 488,100, 491,121, 506,140, 520,160, 530,180, 542,187, 546,200, 546,213, 556,226, 567,240, 562,250, 547,257, 552,268, 551,279, 561,290, 558,301, 553,310, 559,326, 553,340, 535,347, 534,366, 528,390, 517,412, 512,450, 420,480)); g.fill();   // the left head and collar
    curve(g,pairs(325,416, 284,432, 240,455, 202,484, 181,515, 169,560, 163,640, 160,760, 161,840, 168,890, 190,942, 214,1000, 242,1050, 276,1100, 300,1150, 480,1170, 670,1140, 684,1040, 690,960, 760,968, 890,970, 1000,932, 1056,888, 1068,862, 1090,832, 1091,788, 1072,745, 1052,726, 1056,692, 1044,678, 1030,745, 1000,790, 930,780, 800,760, 720,600, 682,530, 645,485, 612,467, 560,452, 505,434, 420,410)); g.fill();                          // the left back, and the arm around the right
    curve(g,pairs(748,372, 748,356, 736,331, 722,309, 704,310, 685,300, 667,284, 655,263, 632,243, 616,226, 609,200, 607,160, 612,122, 630,92, 660,72, 700,64, 750,70, 790,88, 815,110, 830,132, 842,144, 848,160, 846,180, 853,192, 858,212, 856,240, 852,262, 863,283, 881,301, 906,319, 900,380)); g.fill();                                                                       // the right head
    curve(g,pairs(748,357, 728,357, 700,375, 675,405, 645,435, 612,464, 660,600, 720,800, 738,960, 742,1060, 800,1150, 950,1190, 1090,1160, 1142,1060, 1138,975, 1106,912, 1086,850, 1040,760, 1034,700, 1062,680, 1060,660, 1040,648, 1070,632, 1092,610, 1094,580, 1087,520, 1085,470, 1079,412, 1070,375, 1058,350, 1040,338, 1000,322, 960,310, 930,314, 900,322, 830,350)); g.fill();    // the right jacket and hips
    curve(g,pairs(232,1010, 226,1050, 240,1096, 700,1130, 1150,1100, 1172,1052, 1148,990, 1100,920, 700,900, 300,930)); g.fill();                                      // sitting down
    rock(g);
    g.beginPath(); g.ellipse(846,146,43,39,.5,0,7); g.fill();                                                                                                         // the bun, moved out from behind the head to be seen
  }
  function rock(g) { poly(g,rough(pairs(-190,1960, -150,1700, -96,1520, -70,1330, -44,1190, -20,1100, 40,1078, 300,1084, 700,1076, 1100,1086, 1330,1074, 1404,1098, 1410,1170, 1376,1250, 1420,1380, 1452,1540, 1540,1720, 1600,1960),9)); g.fill(); }          // what they sit on
  // Halloween: two old tombstones on the same rock, the moon behind them on the right
  function graves(g) {
    const round = (w,h) => { g.beginPath(); g.moveTo(-w,60); g.lineTo(-w,w*.92-h); g.bezierCurveTo(-w,-h-w*.30,w,-h-w*.30,w,w*.92-h); g.lineTo(w,60); g.closePath(); };
    const gothic = (w,h) => { g.beginPath(); g.moveTo(-w,60); g.lineTo(-w,-h*.70); g.quadraticCurveTo(-w*.66,-h*.70,-w*.64,-h*.79); g.quadraticCurveTo(-w*.42,-h*.97,0,-h); g.quadraticCurveTo(w*.42,-h*.97,w*.64,-h*.79); g.quadraticCurveTo(w*.66,-h*.70,w,-h*.70); g.lineTo(w,60); g.closePath(); };
    const stone = (x,w,h,turn,form,cross) => { g.save(); g.translate(x,1086); g.rotate(turn);
      const cut = cross ? -h : 0; if (cross) { g.fillStyle = tone(.05); for (const [a,b,c,d] of [[-19,cut-150,38,170],[-62,cut-112,124,36]]) g.fillRect(a,b,c,d); g.fillStyle = tone(.30); g.fillRect(12,cut-150,7,150); g.fillRect(12,cut-112,50,6); }
      g.save(); g.translate(-30,8); form(w,h); g.fillStyle = tone(.02); g.fill(); g.restore();                                       // its side, in the dark
      form(w,h); g.fillStyle = fade(g,-h,40,.19,.13,.04); g.fill(); g.save(); g.clip();
      g.save(); g.translate(-9,7); form(w,h); g.restore(); g.lineWidth = 16; g.strokeStyle = tone(.05); g.stroke(); form(w,h); g.lineWidth = 13; g.strokeStyle = fade(g,-h,0,.46,.30,.10); g.stroke();                                                          // the moon catches its edge
      for (let i = 0; i < 130; i++) { const r = rnd(4,30); g.beginPath(); g.ellipse(rnd(-w,w),rnd(-h,20),r,r*rnd(.3,.8),rnd(0,3),0,7); g.fillStyle = tone(rnd() < .6 ? .06 : .25,rnd(.06,.20)); g.fill(); }                                                       // weathered
      g.save(); g.scale(.80,.86); g.translate(0,-h*.035); form(w,h); g.restore(); g.lineWidth = 6; g.strokeStyle = tone(.05,.8); g.stroke();
      g.textAlign = 'center'; g.font = `700 ${w*.50}px Georgia, serif`; for (const [d,v] of [[5,.34],[0,.015]]) { g.fillStyle = tone(v); g.fillText('R.I.P.',d,-h*.50 + d); }
      for (const [y,l] of [[.37,.50],[.28,.34]]) for (const [d,v] of [[4,.28],[0,.02]]) { g.fillStyle = tone(v); g.fillRect(-w*l + d,-h*y + d,w*l*2,11); }
      const crack = rough(cross ? pairs(w,-h*.60, w*.55,-h*.52, w*.42,-h*.34, w*.05,-h*.20, -w*.10,-h*.05) : pairs(-w*.52,-h, -w*.40,-h*.80, -w*.66,-h*.62, -w*.58,-h*.42, -w,-h*.30),26,3); for (const [d,v] of [[4,.32],[0,0]]) { g.save(); g.translate(d,d); poly(g,crack,false); g.lineWidth = 7; g.strokeStyle = tone(v); g.stroke(); g.restore(); }
      g.restore(); g.restore(); };
    stone(345,232,790,-.055,round,false); stone(930,205,640,.075,gothic,true); g.fillStyle = tone(0); rock(g);
    for (const [x,w] of [[340,330],[925,300]]) { g.beginPath(); g.ellipse(x,1096,w,48,0,0,7); g.fill(); }                            // the earth over them, and grass
    g.lineWidth = 7; g.strokeStyle = tone(0); for (let i = 0; i < 150; i++) { const x = rnd(-10,1330), h = rnd(20,88)*(Math.abs(x-345) < 280 || Math.abs(x-930) < 250 ? 1.25 : .6), l = rnd(-.5,.5)*h; g.beginPath(); g.moveTo(x,1090); g.quadraticCurveTo(x + l*.2,1075 - h*.6,x + l,1070 - h); g.stroke(); }
  }
  // Traced from a photo (1082 wide) down to the hips; the legs are made up
  function silhouette(g) {
    curve(g,pairs(386,212, 389,190, 402,164, 424,142, 449,126, 452,112, 462,98, 482,84, 508,73, 540,68, 572,70, 594,77, 606,90, 613,113, 640,114, 668,115, 690,121, 684,133, 662,152, 634,170, 620,181, 625,196, 625,212, 618,224, 612,238, 606,250, 607,266, 596,276, 590,296, 560,300, 500,290, 480,276, 478,256, 462,258, 436,257, 412,247, 394,232)); g.fill();                 // hat and head
    g.beginPath(); g.ellipse(589,243,15,22,.1,0,7); g.lineWidth = 5; g.strokeStyle = tone(0); g.stroke();                                                                  // the earring
    poly(g,pairs(480,250, 594,268, 594,298, 640,308, 700,298, 742,290, 768,272, 800,254, 838,232, 872,207, 884,192, 900,180, 914,177, 925,177, 928,182, 916,188, 928,196, 938,205, 940,216, 936,230, 924,242, 912,238, 905,244, 898,262, 880,288, 850,316, 818,344, 790,368, 762,388, 738,412, 725,432, 718,470, 712,520, 705,580, 699,640, 692,700, 686,750, 681,790, 687,815, 694,836, 684,854, 672,868, 684,888, 693,914, 694,1000, 600,1080, 330,1080, 303,1000, 312,960, 326,912, 344,872, 356,848, 352,836, 356,815, 366,796, 374,784, 400,762, 402,720, 399,690, 397,650, 392,610, 384,570, 378,522, 366,514, 345,522, 318,548, 290,578, 270,606, 268,632, 280,662, 304,690, 332,716, 356,738, 380,722, 398,698, 404,740, 388,764, 366,788, 344,796, 328,796, 296,776, 256,748, 226,722, 202,694, 180,662, 164,634, 162,616, 172,590, 186,558, 200,534, 222,506, 246,474, 272,440, 300,400, 320,374, 346,348, 372,330, 410,322, 440,314, 462,306, 478,290)); g.fill();
    curve(g,pairs(360,962, 303,1000, 300,1090, 304,1210, 311,1340, 317,1470, 319,1590, 312,1690, 290,1730, 252,1752, 236,1772, 246,1787, 330,1789, 402,1784, 410,1750, 410,1690, 424,1590, 440,1470, 458,1340, 478,1220, 498,1132,
      520,1220, 542,1340, 562,1470, 580,1590, 592,1690, 592,1750, 600,1784, 676,1789, 762,1787, 772,1772, 756,1752, 712,1730, 692,1690, 684,1590, 688,1470, 693,1340, 697,1210, 698,1090, 694,1000, 640,962, 500,940)); g.fill();                                          // trousers and boots
  }
}
// What a screen shows of it, and the sun: middle and radius
landscape.view = tall => tall ? {x:0,y:0,w:1125,h:2000,sun:[705,930,68]} : {x:-330,y:468,w:1900,h:1900*9/16,sun:[705,924,52]};
