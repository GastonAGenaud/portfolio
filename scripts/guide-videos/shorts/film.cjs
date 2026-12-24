// Draw each frame from time so the bilingual cuts can have different durations.
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const { readFileSync, writeFileSync } = require('node:fs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { join } = require('node:path');
const boards = require('./boards.json');
const encoder =
  process.env.VIDEO_ENCODER === 'videotoolbox'
    ? [
        '-c:v',
        'h264_videotoolbox',
        '-b:v',
        '690k',
        '-realtime',
        'true',
        '-allow_sw',
        'true',
      ]
    : ['-c:v', 'libx264', '-crf', '23', '-threads', '3', '-preset', 'veryfast'];
const canvas = createCanvas(1280, 720);
const sky = createCanvas(1280, 720);
let c = sky.getContext('2d');
const navy = '#111539',
  white = '#fffcec',
  mint = '#5ffadd',
  yellow = '#ffdf66',
  pink = '#ff527f',
  blue = '#3f5bd1';
const { sin, cos, PI } = Math;
const TAU = 2 * PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
function group(x, y, angle, scale, draw) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  draw();
  c.restore();
}
function gradient(y, end, ...colors) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function oval(x, y, w, h, fill) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, TAU);
  c.fillStyle = fill;
  c.fill();
}
function rect(x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}
function line(path, color, width) {
  const p = new Path2D(path);
  if (width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(p);
  } else {
    c.fillStyle = color;
    c.fill(p);
  }
}
function label(text, x, y, size, fill = white, max = 680) {
  c.fillStyle = fill;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold ' + size + 'px Arial, sans-serif';
  c.fillText(text, x, y, max);
}
function spark(x, y, s, fill) {
  group(x, y, 0, s, () =>
    line(
      'M0 -1 Q.08 -.08 1 0 Q.08 .08 0 1 Q-.08 .08 -1 0 Q-.08 -.08 0 -1',
      fill
    )
  );
}
function drawSky() {
  rect(
    0,
    0,
    1280,
    720,
    0,
    gradient(0, 720, '#100c38', '#282780', '#7363de', '#ffa998')
  );
  oval(575, 984, 1010, 590, '#6246cf4d');
  for (let i = 1; i <= 112; i++) {
    const x = (i * 371) % 1280,
      y = (i * i * 13) % 580,
      s = 1.5 + 0.8 * sin(i);
    if (i % 6) oval(x, y, s, s, '#ddfafa90');
  }
  oval(-65, 907, 700, 391, gradient(480, 720, '#ffb880', '#f97486', '#ab4298'));
  oval(-62, 936, 700, 382, '#cd4899');
  for (let i = 0; i < 6; i++) oval(i * 100, 577 + i * i * 5, 36, 10, '#a93891');
  oval(
    1301,
    886,
    800,
    361,
    gradient(520, 720, '#49d5e2', '#3265ce', '#182572')
  );
  oval(1328, 923, 800, 364, '#2750ae');
  line(
    'M0 617 L85 671 L205 640 L342 710 L400 683 L596 718 L896 639 L979 672 L1160 572 L1190 609 L1280 567 V720 H0Z',
    '#191954'
  );
}
// Only the planet and the bright stars move in the background.
drawSky();
c = canvas.getContext('2d');
function cosmos(t) {
  c.drawImage(sky, 0, 0);
  for (let i = 6; i <= 112; i += 6)
    spark(
      (i * 371) % 1280,
      (i * i * 13) % 580,
      6 + 3.2 * sin(t * 2 + i),
      '#f4fcff'
    );
  group(1105, 74 + 6 * sin(t * 0.7), -0.31, 1, () => {
    oval(0, 0, 155, 30, '#5857d8');
    oval(0, 0, 132, 19, '#211857');
    oval(
      0,
      0,
      89,
      89,
      gradient(-90, 70, '#ffb376', '#ff637c', '#b035ac', '#7734b2')
    );
    c.save();
    c.clip();
    line('M-116 -34 Q-10 20 118 -34', '#ff9989', 17);
    line('M-100 -57 Q-10 4 118 -56', '#ffe198', 6);
    c.restore();
    line(
      'M-155 0 Q-146 57 0 50 Q146 46 155 0 Q90 43 -90 22 Q-145 14 -155 0',
      '#ac9bff'
    );
  });
}
function astronaut(t, mouth, point) {
  // The three pairs of moving external gills distinguish this little axolotl.
  rect(-104, 47, 152, 190, 45, '#122960');
  for (const side of [-1, 1]) {
    group(side * 53, 185, side * (0.32 + 0.1 * sin(t * 2)), 1, () => {
      rect(-28, 0, 56, 90, 26, blue);
      rect(-30, 32, 60, 34, 10, '#0eaab3');
      rect(-34, 60, 72, 42, 21, '#a4fff5');
    });
  }
  rect(
    -93,
    62,
    186,
    173,
    77,
    gradient(103, 239, '#0876b2', '#29d7c8', '#2e76da')
  );
  rect(-52, 155, 104, 58, 16, '#123260');
  rect(-39, 166, 47, 11, 5, mint);
  rect(-39, 185, 30, 11, 5, '#8fc6ff');
  oval(26, 185, 13, 13, yellow);
  function arm(side, angle) {
    group(side * 85, 132, -side * angle, 1, () => {
      rect(-25, -20, 50, 108, 25, '#34bfc8');
      rect(-27, 46, 54, 24, 9, '#fdd670');
      rect(-30, 67, 60, 62, 30, '#c8fff4');
      oval(-24 * side, 88, 14, 22, '#dffffb');
      if (point && side === 1) rect(1, 97, 26, 61, 14, '#dffffb');
    });
  }
  arm(-1, 0.34 + 0.14 * sin(t * 2));
  arm(1, point ? 1.53 + 0.09 * sin(4 * t) : 0.61 + 0.34 * sin(t * 2.5));
  oval(0, 104, 119, 47, '#2651af');
  oval(0, 95, 125, 45, '#d2ffef');
  group(0, -20, 0.065 * sin(t * 2) + (point ? 0.06 : -0.045), 1, () => {
    oval(0, 0, 181, 166, '#095887');
    oval(0, -5, 179, 163, gradient(-167, 140, '#c3fff6', '#48d6ee', '#4777ca'));
    oval(0, -3, 168, 152, gradient(-151, 148, '#2957a2', '#122453', '#13779d'));
    for (const side of [-1, 1]) {
      group(side * 167, 36, 0, 1, () => {
        rect(-26, -43, 52, 86, 21, '#3163bb');
        rect(-20, -34, 40, 68, 20, '#83efe9');
        rect(-9, -22, 18, 44, 9, '#2c9dbd');
      });
      for (let i = -1; i <= 1; i++) {
        group(
          side * 97 + i * 4,
          0,
          side * (PI / 2 + i * 0.9 + 0.065 * sin(4 * t + i)),
          1,
          () => {
            line(
              'M-11 8 Q-45 -50 0 -61 Q45 -50 11 8Z',
              i === 1 ? '#fe846f' : '#ff477c'
            );
            rect(-4, -44, 8, 47, 4, '#ffb08c');
          }
        );
      }
    }
    oval(7, 1, 114, 102, '#ed3d7f');
    oval(10, -9, 111, 97, gradient(-108, 81, '#ff917b', '#ff6180', '#ff8c80'));
    oval(18, 19, 94, 67, gradient(-39, 95, '#ffaf8c', '#ffe3ab'));
    for (const side of [-1, 1]) {
      const x = side * 53 + 19;
      oval(x + side * 7, 35, 20, 10, '#ff6682');
      const blink = 1 - 0.95 * Math.pow(Math.max(0, cos(2.6 * t + 1)), 100);
      group(x, 3, 0, 1, () => {
        c.scale(1, blink);
        oval(0, 0, 20, 29, navy);
        oval(5, -11, 7, 8, white);
        oval(10, 3, 3, 3, '#8ce1ff');
      });
    }
    for (let i = -1; i <= 1; i++)
      oval(i * 18 + 14, -57 + 6 * Math.abs(i), 5, 8, '#fb5161');
    if (mouth > 0.09) {
      oval(20, 38, 17, 6 + 18 * mouth, navy);
      oval(20, 41 + 10 * mouth, 10, 4 + 3 * mouth, '#ff5883');
    } else line('M4 31 Q18 53 37 31', navy, 6);
    line('M-112 -88 Q-57 -149 20 -135', '#c1fffeaa', 13);
    oval(48, -129, 10, 7, '#ddffffcc');
    line('M106 91 Q130 73 140 48', '#86ffff77', 9);
  });
}
function shopping(t, es) {
  group(1, -40 + sin(t * 2) * 10, 0.08, 1, () => {
    rect(-140, -126, 260, 168, 24, '#eb7a43');
    rect(-140, -126, 260, 117, 20, '#ffbc48');
    rect(-34, -126, 54, 117, 0, '#ffec99');
    group(122, -84, 0.17 + 0.08 * sin(t * 2), 1, () => {
      rect(-133, -57, 266, 114, 22, '#ad2558');
      rect(-133, -65, 266, 114, 22, pink);
      label('−10%', 0, 0, 83);
    });
  });
  group(-32, 39, 0, 1, () => {
    for (const x of [-108, 159]) {
      oval(x, 154, 33, 33, navy);
      oval(x, 154, 17, 17, mint);
    }
    line('M-267 -141 H-208 L-154 111 H190', mint, 20);
    line('M-194 -90 H226 L187 68 H-159Z', '#2395c9');
    line('M-194 -90 H226 L187 52 H-159Z', mint);
    label('$200', 15, -7, 104, navy);
    rect(-287, -156, 83, 29, 14, yellow);
  });
  spark(-210, -150, 23 + 5 * sin(3 * t), yellow);
  spark(257, 63, 18, white);
  label(es ? '¿Cuánto pagás?' : 'What do you pay?', 0, 277, 58);
}
function ticket(top, main, sub, bg = yellow) {
  rect(-289, -153, 578, 331, 39, '#17165188');
  rect(-289, -167, 578, 331, 39, bg);
  for (const x of [-290, 290]) oval(x, 51, 22, 22, '#393398');
  for (let x = -247; x < 252; x += 32) rect(x, 48, 16, 5, 2, navy);
  label(top, 0, -112, 39, navy, 519);
  label(main, 0, -17, 104, navy, 527);
  label(sub, 0, 108, 47, navy, 513);
}
function cost(es, added, dt) {
  const amount = added ? 210 : 200,
    discount = added ? 21 : 0;
  rect(-266, -221, 532, 449, 26, white);
  for (let i = -246; i <= 246; i += 41) oval(i, 226, 14, 14, white);
  label(es ? 'TU COMPRA' : 'YOUR CART', 0, -153, 40, blue);
  label(es ? 'Carrito' : 'Cart', -131, -61, 43, navy);
  label('$' + amount, 128, -61, 58, navy);
  label(es ? 'Cupón' : 'Coupon', -131, 15, 43, navy);
  if (dt > 0.38) label('−$' + discount, 128, 15, 58, '#c72e61');
  rect(-212, 70, 424, 4, 2, '#a6c3d1');
  if (dt > 0.9)
    group(0, 150, 0, clamp((dt - 0.9) * 4), () => {
      rect(-222, -53, 444, 106, 21, mint);
      label('Total', -134, 0, 40, navy);
      label('$' + (amount - discount), 92, 0, 75, navy);
    });
}
// Shared animated props. Each spoken beat has its own illustration and labels.
function prop(kind, t) {
  const bob = 6 * sin(4 * t);
  const paper = () => {
    rect(-114, -113, 228, 239, 21, '#564395');
    rect(-114, -123, 228, 239, 21, white);
  };
  const eyes = () => {
    for (const x of [-48, 48]) oval(x, -11, 12, 16 + 4 * sin(t * 3), mint);
    line('M-22 16 Q0 40 22 16', mint, 9);
  };
  switch (kind) {
    case 'card':
      group(0, 0, -0.14 + 0.055 * sin(t * 2), 1, () => {
        rect(-173, -93, 346, 214, 27, '#076caa');
        rect(-173, -105, 346, 214, 27, mint);
        rect(-140, -59, 68, 49, 10, '#ffa54b');
        rect(-140, -59, 68, 43, 10, yellow);
        for (let x = -134; x < 100; x += 69) rect(x, 40, 53, 13, 6, navy);
        oval(87, -40, 33, 33, pink);
        oval(118, -40, 33, 33, '#ffb02c');
      });
      break;
    case 'chat':
      line('M-94 29 L-107 135 L-5 47Z', mint);
      rect(-170, -105, 340, 185, 58, mint);
      for (let i = 0; i < 3; i++)
        oval((i - 1) * 72, -9 + 10 * sin(t * 5 - i), 21, 21, navy);
      break;
    case 'flask':
      line(
        'M-48 -106 V-28 L-133 94 Q-144 120 -107 120 H107 Q144 120 133 94 L48 -28 V-106Z',
        '#ade7ff'
      );
      line(
        'M-71 35 Q-15 14 74 35 L119 97 Q120 107 98 107 H-98 Q-120 107 -119 97Z',
        '#168dbf'
      );
      rect(-76, -119, 152, 31, 14, white);
      for (let i = 0; i < 6; i++)
        oval(
          25 * cos(i * 4.1 + t),
          93 - ((t * 92 + i * 37) % 225),
          6 + i * 1.3,
          i * 1.3 + 6,
          mint
        );
      break;
    case 'box':
      rect(-124, -90, 248, 213, 16, '#f07950');
      rect(-138, -111, 276, 78, 15, yellow);
      rect(-24, -110, 48, 233, 3, '#ffa648');
      rect(28, 20, 74, 57, 5, white);
      for (let i = 0; i < 7; i++)
        rect(37 + i * 9, 29, 3 + (i % 4), 36, 0, navy);
      line('M-125 -8 H-181 M-133 29 H-211 M-134 66 H-174', mint, 12);
      break;
    case 'train':
      for (let i = 0; i < 2; i++)
        line('M-230 ' + (i * 19 + 101) + ' H230', white, 6);
      group(21 * sin(t * 2), 0, 0, 1, () => {
        rect(-170, -87, 310, 163, 38, mint);
        line('M88 -87 Q151 -91 193 43 Q202 76 153 76 H77Z', mint);
        for (let x = -140; x < 84; x += 75) rect(x, -60, 54, 69, 10, navy);
        line('M95 -60 H121 L154 9 H95Z', navy);
        rect(-169, 29, 351, 13, 5, blue);
        for (const x of [-103, 98]) oval(x, 76, 27, 27, navy);
      });
      break;
    case 'lens':
      paper();
      for (let y = -77; y <= 63; y += 44)
        rect(-75, y, y === 55 ? 93 : 150, 16, 8, '#7386dc');
      group(50 * cos(t * 2), bob, 0, 1, () => {
        line('M56 54 L137 133', yellow, 29);
        oval(0, 0, 93, 93, navy);
        oval(0, 0, 81, 81, mint);
        oval(0, 0, 64, 64, '#3565b7');
        line('M-30 -20 Q-12 -49 22 -30', white, 10);
      });
      break;
    case 'doc':
      paper();
      rect(-65, -138, 130, 43, 18, yellow);
      for (let i = 0; i < 3; i++) {
        const y = i * 58 - 62;
        rect(-42, y, 110, 15, 7, blue);
        line('M-95 ' + y + ' l10 11 20 -24', '#11ab98', 9);
      }
      break;
    case 'bot':
      line('M0 -136 V-60', mint, 17);
      oval(0, -131, 21, 21, yellow);
      rect(-179, -37, 358, 76, 28, '#2d91c8');
      rect(-144, -88, 288, 187, 56, white);
      rect(-118, -64, 236, 133, 47, navy);
      eyes();
      break;
    case 'data':
      for (let i = 0; i < 3; i++) {
        const y = 50 - 70 * i + i * bob;
        rect(-130, y - 12, 260, 50, 7, '#178bc7');
        oval(0, y + 31, 130, 35, '#178bc7');
        oval(0, y - 13, 130, 35, mint);
        oval(84, y + 31, 8, 8, white);
      }
      break;
    case 'shield':
      line(
        'M0 -136 Q55 -96 122 -90 Q140 67 0 137 Q-140 67 -122 -90 Q-55 -96 0 -136',
        mint
      );
      line(
        'M0 -105 Q56 -75 96 -69 Q106 49 0 108 Q-106 49 -96 -69 Q-56 -75 0 -105',
        '#1273b2'
      );
      line('M-46 -2 L-11 35 L52 -37', white, 18);
      break;
    case 'time':
      rect(-42, -143, 84, 36, 9, mint);
      oval(0, 6, 120, 120, mint);
      oval(0, 6, 97, 97, navy);
      for (let i = 0; i < 12; i++)
        oval(86 * sin((i * PI) / 6), 6 - 86 * cos((i * PI) / 6), 4, 4, white);
      group(0, 6, t * 2, 1, () => line('M0 0 V-72', yellow, 12));
      oval(0, 6, 12, 12, pink);
      break;
    case 'chart':
      for (let i = 0; i < 4; i++) {
        const h = [74, 114, 86, 195][i] + 17 * sin(t * 3 - i);
        rect(-151 + i * 79, 101 - h, 55, h, 13, [mint, white, pink, yellow][i]);
      }
      rect(-185, 96, 370, 13, 7, mint);
      break;
    case 'bug':
      for (const x of [-1, 1])
        for (const y of [-1, 0, 1])
          group(
            x * 78,
            10 + y * 60,
            x * (y * 0.58 + 0.13 * sin(7 * t)),
            1,
            () => rect(x > 0 ? 0 : -78, -8, 78, 16, 7, yellow)
          );
      oval(0, -65, 71, 61, navy);
      oval(0, 20, 103, 108, pink);
      rect(-7, -81, 14, 206, 6, navy);
      for (const x of [-44, 44]) {
        oval(x, -13, 17, 17, navy);
        oval(x, 57, 14, 14, navy);
      }
      break;
    case 'window':
      rect(-184, -114, 368, 225, 24, white);
      rect(-184, -114, 368, 51, 19, blue);
      for (let i = 0; i < 3; i++)
        oval(-150 + 33 * i, -89, 8, 8, [pink, yellow, mint][i]);
      rect(-127, -30, 254, 48, 13, '#b9bef7');
      rect(-74, 44, 148, 36, 10, '#1978b5');
      group(90 + 33 * sin(t * 2), 67 + bob, 0, 1, () =>
        line('M-20 -38 L-12 42 L9 18 L43 16Z', navy)
      );
      break;
    case 'pass':
    case 'fail': {
      const ok = kind === 'pass';
      oval(0, 5, 124, 124, ok ? '#267fc7' : '#c51b60');
      oval(0, -6, 122, 122, ok ? mint : '#ff7890');
      line(
        ok ? 'M-56 -3 L-13 37 L58 -46' : 'M-41 -48 L41 36 M-41 36 L41 -48',
        navy,
        25
      );
      break;
    }
    default:
      throw Error('Unknown graphic: ' + kind);
  }
}
function panel([kind, spanish, english], es, t, dt) {
  const [a, b] = (es ? spanish : english).split('~');
  const pop = (delay) =>
    1 -
    Math.exp(-6 * Math.max(0, dt - delay)) * cos(9 * Math.max(0, dt - delay));
  const number = clamp(dt * 0.85);
  if (kind === 'flow' || kind === 'split') {
    const split = kind === 'split';
    for (let i = 0; i < 2; i++)
      group(0, i ? 102 : -102, 0, pop(i * 0.65), () => {
        rect(-296, -66, 592, 146, 29, '#21104899');
        rect(-296, -75, 592, 146, 29, i ? mint : yellow);
        label(i ? b : a, 0, 4, 65, navy, 545);
      });
    group(0, 0, 0, pop(0.3), () => {
      oval(0, 0, 47, 47, navy);
      if (split) label('≠', 0, 2, 60, white);
      else line('M0 -21 V21 M-21 1 L0 22 L21 1', mint, 10);
    });
  } else if (kind === 'rows' || kind === 'range') {
    const values = [a, ...b.split('/')];
    if (values.length !== 3) throw Error(values);
    for (let i = 0; i < 3; i++)
      group(0, (i - 1) * 143, 0, pop(i * 0.62), () => {
        rect(-288, -58, 576, 116, 24, white);
        oval(-215, 0, 39, 39, kind === 'rows' ? yellow : i ? mint : pink);
        if (kind === 'rows') label(String(i + 1), -215, 3, 44, navy);
        else
          line(
            i ? 'M-235 0 l15 14 26 -30' : 'M-230 -15 l30 30 M-230 15 l30 -30',
            navy,
            9
          );
        label(values[i], 34, 6, 55, navy, 417);
      });
  } else if (kind === 'term') {
    rect(-303, -160, 606, 324, 26, navy);
    for (let i = 0; i < 3; i++)
      oval(-252 + i * 38, -112, 11, 11, [pink, yellow, mint][i]);
    rect(-264, -75, 528, 3, 1, blue);
    label(a.slice(0, Math.ceil(a.length * number)), 0, -5, 52, mint, 557);
    if (dt > 1.2) label(b, 0, 94, 53, white, 546);
  } else {
    group(0, -83 + 9 * sin(2 * t), 0.055 * sin(2.8 * t), 1.08, () =>
      prop(kind, t)
    );
    spark(-223, -111, 19 + 5 * sin(4 * t), yellow);
    spark(221, -43, 21 + 6 * sin(4 * t + 2), mint);
    label(a, 0, 118, 79, white, 623);
    group(0, 209, 0, pop(0.38), () => {
      rect(-284, -43, 568, 86, 43, navy);
      label(b, 0, 4, 47, mint, 509);
    });
  }
}

function scene(day, es, t, id, dt, mouth) {
  const board = day === 1 ? null : boards[day][id];
  cosmos(t);
  const tr = (a, b) => (es ? a : b);
  group(
    268 + 12 * sin(1.3 * t),
    321 + 18 * sin(2.65 * t),
    0.04 * sin(2 * t) - 0.14,
    1.06,
    () => astronaut(t, mouth, board ? id % 3 !== 0 : id !== 0 && id !== 7)
  );
  group(
    837,
    331 + 6 * cos(2 * t),
    0,
    id === 0 ? 1 : 1 - Math.exp(-7 * dt) * cos(10 * dt),
    () => {
      if (board) return panel(board, es, t, dt);
      switch (id) {
        case 0:
          shopping(t, es);
          break;
        case 1:
          ticket(
            tr('Respuesta de la IA', 'AI prediction'),
            '$180',
            tr('¿Seguro?', 'Are you sure?'),
            '#cca7ff'
          );
          break;
        case 2:
          ticket(
            tr('Cupón', 'Coupon'),
            '−10%',
            tr('Ver condiciones', 'Read the terms')
          );
          break;
        case 3:
          ticket(
            tr('10% de descuento', '10% discount'),
            tr('Más de', 'Over'),
            '$200'
          );
          break;
        case 4:
        case 7:
        case 9: {
          const equal = id !== 4;
          label(
            id === 4
              ? tr('Más de', 'Over')
              : id === 7
              ? tr('¿Y si cambiamos…?', 'What if we change…?')
              : tr('A partir de', 'At least'),
            0,
            -161,
            55
          );
          label(
            equal ? '≥ $200' : '> $200',
            0,
            -64,
            110,
            equal ? mint : yellow
          );
          rect(-295, 71, 590, 11, 6, '#8a86ed');
          rect(0, 71, 295, 11, 6, mint);
          for (const x of [-213, 0, 213]) {
            oval(x, 76, 23, 23, white);
            oval(
              x,
              76,
              16,
              16,
              x === 0 && !equal ? navy : x >= 0 ? mint : pink
            );
            label('$' + (200 + (x / 213) * 10), x, 150, 50);
          }
          spark(0, 29, 12 + 6 * sin(4 * t), yellow);
          if (id === 9)
            label(tr('¿Cuánto pagás?', 'What do you pay?'), 0, 237, 52, white);
          break;
        }
        case 5:
        case 6:
          cost(es, id === 6, dt);
          break;
        case 8:
          for (const [i, s] of [
            tr('IA propone', 'AI suggests'),
            tr('Vos verificás', 'You verify'),
          ].entries()) {
            if (dt < i * 1.7) continue;
            group(0, -96 + i * 195, 0, clamp((dt - i * 1.7) * 3), () => {
              rect(-294, -72, 588, 144, 32, i ? mint : yellow);
              label(s, 0, 0, 62, navy, 522);
            });
          }
          break;
      }
    }
  );
  rect(48, 38, 250, 57, 29, '#0f133e');
  spark(76, 66, 14, mint);
  label('GG   /   QA   ' + String(day).padStart(2, '0'), 187, 68, 26);
}
async function render(day, lang) {
  const root = process.env.SOUND_CACHE,
    name = 'd' + String(day).padStart(2, '0') + '-' + lang,
    stem = 'public/publications/qa-ai/shorts/' + name;
  const { levels, cues, fps } = JSON.parse(
    readFileSync(join(root, name + '.json'))
  );
  const es = lang === 'es';
  if (day !== 1 && boards[day]?.length !== cues.length) throw Error(name);
  scene(day, es, 1.2, 0, 1.6, 0);
  writeFileSync(stem + '.jpg', canvas.toBuffer('image/jpeg', 93));
  if (process.argv.includes('--preview')) {
    for (let i = 0; i < cues.length; i++) {
      scene(day, es, cues[i] + 2, i, 2.1, 0.6);
      writeFileSync(
        join(root, name + i + '.jpg'),
        canvas.toBuffer('image/jpeg', 91)
      );
    }
    return;
  }
  const child = spawn(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1280x720',
      '-r',
      String(fps),
      '-i',
      '-',
      '-i',
      join(root, name + '.wav'),
      ...encoder,
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      '-af',
      'loudnorm=I=-16:TP=-1.5:LRA=8',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      stem + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  );
  const done = once(child, 'exit');
  for (let f = 0; f < levels.length; f++) {
    const t = f / fps,
      id = Math.max(
        0,
        cues.findLastIndex((cue) => cue <= t)
      );
    scene(day, es, t, id, t - cues[id], (levels[f] + (levels[f - 1] || 0)) / 2);
    if (!child.stdin.write(canvas.data())) await once(child.stdin, 'drain');
  }
  child.stdin.end();
  const [code] = await done;
  if (code) throw new Error('ffmpeg exited ' + code);
  console.log(name, levels.length / fps);
}
async function main() {
  const days = process.argv
    .slice(2)
    .filter((d) => !d.startsWith('--'))
    .map(Number);
  for (const day of days.length ? days : [1]) {
    if (!process.argv.includes('--en')) await render(day, 'es');
    await render(day, 'en');
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
