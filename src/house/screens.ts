// The pictures inside the house: what is on the monitors and in the frames. Product screens are the
// real screenshots from public/screens; the rest is drawn from facts in the case studies.
import { CanvasTexture, SRGBColorSpace } from 'three';

const SHOTS: Record<string, string> = {
  'dr-aigent': '/screens/dr-aigent-1.webp',
  jema: '/screens/jema-1.webp',
  cuepilates: '/screens/cuepilates-2.webp',
  portal: '/screens/diettalk-1.webp',
};
const SIZE: Record<string, [number, number]> = {
  'dr-aigent': [1024, 768], jema: [1024, 768], cuepilates: [1024, 650], portal: [1024, 648], diettalk: [420, 790], truecert: [820, 520], code: [820, 514], status: [820, 514],
  slack: [512, 374], rules: [640, 390], award: [560, 436], chart: [400, 528], invoice: [900, 588], emr: [800, 620], 'emr-empty': [800, 620], sheet: [900, 588], down: [760, 440], guard: [760, 440], report: [420, 790], words: [1410, 870],
};
const F = "'Schibsted Grotesk Variable', 'Helvetica Neue', Arial, sans-serif";
const S = "'Young Serif', Georgia, serif";

export function paint(name: string, text: string, reuse?: CanvasTexture): CanvasTexture {
  const [w, h] = SIZE[name] ?? [256, 256];
  const c = (reuse?.image as HTMLCanvasElement) ?? document.createElement('canvas');
  if (!reuse) {
    c.width = w;
    c.height = h;
  }
  const g = c.getContext('2d')!;
  const t = reuse ?? new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  const bar = (x: number, y: number, bw: number, bh: number, col: string, r = bh / 2) => {
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(x, y, bw, bh, r);
    g.fill();
  };
  const say = (s: string, x: number, y: number, size: number, col: string, f = `600 ${size}px ${F}`) => {
    g.font = f;
    g.fillStyle = col;
    g.fillText(s, x, y);
  };

  if (SHOTS[name]) {
    bar(0, 0, w, h, '#eef0f4', 0);
    const img = new Image();
    img.onload = () => {
      // fill the screen, keeping the top left of the picture
      const k = Math.max(w / img.width, h / img.height);
      g.drawImage(img, 0, 0, w / k, h / k, 0, 0, w, h);
      t.needsUpdate = true;
    };
    img.src = SHOTS[name];
  } else if (name === 'truecert') {
    bar(0, 0, w, h, '#f7faf6', 0);
    bar(0, 0, w, 64, '#2f6b52', 0);
    say('TRUE Zero Waste certification', 28, 42, 26, '#fff');
    say('Platinum', 28, 132, 46, '#1f4637', `400 46px ${S}`);
    bar(28, 158, w - 56, 26, '#dbe7dd');
    bar(28, 158, (w - 56) * 0.86, 26, '#4f9a63');
    const levels = ['Certified', 'Silver', 'Gold', 'Platinum'];
    levels.forEach((l, i) => say(l, 28 + i * 200, 216, 20, '#54705f'));
    for (let i = 0; i < 8; i++) {
      const [x, y] = [28 + (i % 2) * 388, 250 + Math.floor(i / 2) * 64];
      bar(x, y, 372, 50, '#fff', 10);
      bar(x + 16, y + 20, 150 + ((i * 53) % 110), 11, '#c2d1c5');
      bar(x + 326, y + 12, 27, 27, '#4f9a63');
    }
  } else if (name === 'emr' || name === 'emr-empty') {
    // a clinic's records program, the kind that has no way in for other software: no real product, no names
    const done = name === 'emr';
    bar(0, 0, w, h, '#d9dde3', 0);
    bar(0, 0, w, 46, '#44546e', 0);
    say('Patient chart', 20, 32, 24, '#fff');
    for (let i = 0; i < 3; i++) bar(w - 38 * (i + 1), 13, 22, 20, '#8b9ab3', 3);
    for (let i = 0; i < 8; i++) bar(16 + i * 74, 58, 64, 30, '#eef0f3', 3);
    bar(16, 102, 190, h - 118, '#fff', 0);
    for (let i = 0; i < 11; i++) {
      if (i === 2) bar(16, 112 + i * 44, 190, 38, '#c5d6f3', 0);
      bar(30, 125 + i * 44, 84 + ((i * 37) % 60), 11, i === 2 ? '#2d4a80' : '#9aa3b0', 2);
    }
    bar(220, 102, w - 236, h - 118, '#fff', 0);
    for (let i = 0; i < 5; i++) bar(242, 128 + i * 32, 250 + ((i * 97) % 240), 11, '#a4acb8', 2);
    if (done) {
      bar(232, 304, w - 260, 210, '#e2f3e5', 6);
      say('Note added', 252, 344, 27, '#22663a');
      for (let i = 0; i < 4; i++) bar(252, 368 + i * 34, 270 + ((i * 83) % 200), 13, '#4a8a5e', 2);
      bar(232, 534, 300, 48, '#2f8a4c', 6);
      say('Same patient', 288, 567, 24, '#fff');
      g.strokeStyle = '#fff';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(250, 558);
      g.lineTo(260, 569);
      g.lineTo(277, 546);
      g.stroke();
    } else bar(244, 304, 4, 34, '#2b2a33', 0);
  } else if (name === 'sheet') {
    // the spreadsheet everything used to live in
    bar(0, 0, w, h, '#fff', 0);
    bar(0, 0, w, 54, '#3d7a55', 0);
    bar(0, 54, w, 38, '#e6eae6', 0);
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 7; j++) {
        const [x, y] = [j * 130, 92 + i * 36];
        g.strokeStyle = '#ccd3cc';
        g.lineWidth = 2;
        g.strokeRect(x, y, 130, 36);
        if ((i * 5 + j * 3) % 7 === 2) bar(x + 2, y + 2, 126, 32, (i + j) % 2 ? '#f6d9b8' : '#f7c9bd', 0);
        if ((i * 3 + j * 7) % 5) bar(x + 12, y + 13, 40 + ((i * 31 + j * 17) % 62), 10, '#8d968f', 2);
      }
  } else if (name === 'down' || name === 'guard') {
    const bad = name === 'down';
    bar(0, 0, w, h, bad ? '#3a1b1c' : '#17281f', 0);
    bar(44, 58, 66, 66, bad ? '#ff5a3c' : '#4fd07a', 33);
    say(bad ? 'Offline' : 'Online', 140, 112, 62, bad ? '#ffc9bc' : '#d5f7de', `400 62px ${S}`);
    say(bad ? 'Database not found' : 'Delete everything?', 44, 226, 44, bad ? '#ff9b85' : '#9fb8a8');
    if (bad) for (let i = 0; i < 3; i++) bar(44, 278 + i * 44, 330 + ((i * 131) % 260), 16, '#7a3b36', 4);
    else {
      bar(44, 270, w - 88, 110, '#4fd07a', 14);
      say('Refused. Live data.', 78, 342, 50, '#10301c');
    }
  } else if (name === 'report') {
    // the patient's own copy, sent as a message
    bar(0, 0, w, h, '#cfe0ea', 0);
    bar(0, 0, w, 84, '#b9cfdc', 0);
    say('Your clinic', 30, 56, 34, '#22303a');
    bar(24, 116, w - 72, 470, '#fff', 22);
    say('Your report', 50, 182, 42, '#5d2f1c', `400 42px ${S}`);
    for (let i = 0; i < 5; i++) bar(50, 214 + i * 38, 190 + ((i * 67) % 100), 14, '#b9aca2');
    bar(50, 420, w - 124, 132, '#f3e4d2', 14);
    for (let i = 0; i < 4; i++) bar(72 + i * 64, 450, 44, 72, ['#a9633c', '#7d9a5a', '#c9573f', '#c9a24a'][i], 10);
  } else if (name === 'invoice') {
    bar(0, 0, w, h, '#fbfaf6', 0);
    say('Vendor', 32, 58, 26, '#5b6b6a');
    say('Date', 400, 58, 26, '#5b6b6a');
    say('Total', 690, 58, 26, '#5b6b6a');
    for (let i = 0; i < 7; i++) {
      const y = 84 + i * 70;
      bar(24, y, w - 48, 58, i === 4 ? '#fbe0d6' : i % 2 ? '#fff' : '#eef4f2', 8);
      bar(44, y + 22, 170 + ((i * 47) % 120), 15, '#3f5f5b');
      bar(400, y + 22, 130, 15, '#a9bab7');
      bar(690, y + 22, 90 + ((i * 31) % 60), 15, '#3f5f5b');
      if (i === 4) say('Duplicate', 545, y + 38, 24, '#c0401f');
    }
  } else if (name === 'code') {
    bar(0, 0, w, h, '#20222e', 0);
    const cols = ['#f0c24b', '#7fc8a9', '#e8836b', '#9db4dd', '#6a6f86'];
    for (let i = 0; i < 17; i++) {
      let x = 34 + ((i * 5) % 4) * 32;
      for (let j = 0; j < 2 + ((i * 7) % 3); j++) {
        const l = 50 + ((i * 41 + j * 67) % 130);
        bar(x, 28 + i * 28, l, 12, cols[(i * 3 + j) % 5]);
        x += l + 16;
      }
    }
  } else if (name === 'status') {
    bar(0, 0, w, h, '#f4f2ec', 0);
    say('Running', 34, 74, 48, '#23303a', `400 48px ${S}`);
    ['Clinic', 'Pilates', 'Portal', 'Certificates'].forEach((s, i) => {
      const y = 112 + i * 94;
      bar(28, y, w - 56, 76, '#fff', 14);
      bar(50, y + 26, 24, 24, '#4fae6a');
      say(s, 94, y + 48, 28, '#23303a');
      for (let j = 0; j < 22; j++) bar(400 + j * 17, y + 20, 10, 36, '#9fd6ae', 4);
    });
  } else if (name === 'slack') {
    bar(0, 0, w, h, '#fff', 0);
    bar(0, 0, 90, h, '#4b3a57', 0);
    for (let i = 0; i < 4; i++) {
      bar(114, 30 + i * 84, 46, 46, ['#6fb0d8', '#e27a5c', '#6fb0d8', '#8c4a6b'][i], 10);
      bar(176, 34 + i * 84, 110, 13, '#4a4553');
      bar(176, 58 + i * 84, 200 + ((i * 53) % 100), 11, '#c9c3d1');
    }
  } else if (name === 'diettalk') {
    // a photographed meal, each food found and outlined
    bar(0, 0, w, h, '#fffaf2', 0);
    say('Lunch', 32, 82, 52, '#3a2c22', `400 52px ${S}`);
    bar(28, 112, w - 56, 330, '#d5a06e', 26);
    bar(74, 140, 272, 272, '#fbfbf8');
    for (const [x, y, z, c] of [[150, 212, 88, '#6fa35a'], [262, 206, 74, '#d9534a'], [170, 326, 78, '#f0c24b'], [274, 318, 82, '#c98f5a']] as const) {
      bar(x - z / 2, y - z / 2, z, z, c);
      g.strokeStyle = '#fff';
      g.lineWidth = 6;
      g.strokeRect(x - z / 2 - 9, y - z / 2 - 9, z + 18, z + 18);
    }
    ['#6fa35a', '#d9534a', '#f0c24b', '#c98f5a'].forEach((c, i) => {
      const y = 474 + i * 74;
      bar(28, y, w - 56, 60, '#fff', 14);
      bar(46, y + 17, 26, 26, c, 8);
      bar(92, y + 23, 110 + ((i * 47) % 80), 14, '#7b6a5c');
      bar(w - 116, y + 23, 62, 14, '#d8cabb');
    });
  } else if (name === 'rules') {
    bar(0, 0, w, h, '#fbf8f1', 0);
    say('Nothing ships', 46, 150, 72, '#4b3a57', `400 72px ${S}`);
    say('without a yes', 46, 240, 72, '#4b3a57', `400 72px ${S}`);
    bar(46, 296, 210, 18, '#4fae6a');
  } else if (name === 'award') {
    bar(0, 0, w, h, '#fbf8f1', 0);
    g.strokeStyle = '#4f9a63';
    g.lineWidth = 10;
    g.strokeRect(24, 24, w - 48, h - 48);
    say('Certified', w / 2 - 128, 170, 62, '#1f4637', `400 62px ${S}`);
    bar(w / 2 - 110, 210, 220, 13, '#c2d1c5');
    bar(w / 2 - 38, 270, 76, 76, '#e0b04b');
  } else if (name === 'chart') {
    bar(0, 0, w, h, '#fbfbf8', 0);
    ['E', 'F P', 'T O Z', 'L P E D'].forEach((s, i) => {
      const z = 120 - i * 26;
      g.textAlign = 'center';
      say(s, w / 2, 130 + i * 105, z, '#2b2a33', `700 ${z}px ${F}`);
      g.textAlign = 'left';
    });
  } else if (name === 'words') {
    g.clearRect(0, 0, w, h);
    const s = text.trim();
    if (s) {
      const list = s.split(/\s+/);
      let size = 230;
      let lines: string[] = [];
      for (; size > 44; size -= 6) {
        g.font = `400 ${size}px ${S}`;
        lines = [];
        let cur = '';
        for (const word of list) {
          const next = cur ? `${cur} ${word}` : word;
          if (g.measureText(next).width > w - 40 && cur) {
            lines.push(cur);
            cur = word;
          } else cur = next;
        }
        lines.push(cur);
        if (lines.length * size * 1.08 < h - 20 && lines.every((l) => g.measureText(l).width <= w - 40)) break;
      }
      const top = (h - lines.length * size * 1.08) / 2;
      lines.forEach((l, i) => say(l, 20, top + (i + 0.82) * size * 1.08, size, '#c23f26', `400 ${size}px ${S}`));
    }
  }
  t.needsUpdate = true;
  return t;
}
