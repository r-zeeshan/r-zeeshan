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
  slack: [620, 460], 'slack-wait': [620, 460], 'job-plan': [256, 256], 'job-code': [256, 256], lab: [300, 388], jot: [300, 360], schedule: [910, 518], bugs: [448, 630], 'bugs-done': [448, 630], recycle: [256, 256], 'inv-a': [300, 392], 'inv-b': [300, 372], 'inv-c': [300, 392], 'inv-hand': [300, 392], rules: [640, 390], chart: [400, 528], invoice: [900, 588], emr: [800, 620], 'emr-empty': [800, 620], sheet: [900, 588], down: [910, 518], guard: [760, 440], report: [420, 790], words: [1410, 870],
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
    say('Your answers', 28, 124, 40, '#1f4637', `400 40px ${S}`);
    bar(420, 98, 372, 22, '#dbe7dd');
    bar(420, 98, 250, 22, '#4f9a63');
    ([['The answer is clear', 1], ['Missing: how much was saved', 0], ['The document supports it', 1]] as const).forEach(([l, ok], i) => {
      const y = 154 + i * 120;
      bar(28, y, w - 56, 104, ok ? '#fff' : '#fdeccd', 14);
      bar(50, y + 20, 330 + ((i * 97) % 200), 12, '#c2d1c5');
      say(l, 104, y + 77, 33, ok ? '#2a5c43' : '#80520a');
      bar(50, y + 50, 36, 36, ok ? '#4f9a63' : '#e0962b');
    });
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
    // the four parts of a visit note. Before, the doctor types them; after, they arrive written.
    const top = done ? 238 : 130;
    if (done) {
      bar(232, 112, w - 260, 50, '#2f8a4c', 6);
      say('Same patient', 292, 147, 28, '#fff');
      g.strokeStyle = '#fff';
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(250, 138);
      g.lineTo(260, 149);
      g.lineTo(277, 126);
      g.stroke();
      bar(232, 174, w - 260, 418, '#e2f3e5', 6);
      say('Note added', 252, 216, 32, '#22663a');
    }
    ['S', 'O', 'A', 'P'].forEach((l, i) => {
      const y = top + i * (done ? 88 : 112);
      say(l, 250, y + 34, 34, done ? '#22663a' : '#5d6675');
      const n = done ? 3 : i ? 0 : 2;
      for (let j = 0; j < n; j++) bar(296, y + 10 + j * 24, !done && j === 1 ? 120 : 260 + ((i * 83 + j * 61) % 190), 12, done ? '#4a8a5e' : '#a4acb8', 2);
      if (!done && !i) bar(424, y + 26, 5, 30, '#2b2a33', 0);
      if (!done && i) bar(296, y + 50, w - 350, 2, '#d5d9df', 0);
    });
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
  } else if (name === 'down' || name === 'schedule') {
    // the schedule of a conference, before and after its database was lost
    const bad = name === 'down';
    bar(0, 0, w, h, bad ? '#3a1b1c' : '#f6f7f9', 0);
    say('Conference schedule', 36, 62, 42, bad ? '#ffc9bc' : '#23303a', `400 42px ${S}`);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const [x, y] = [36 + i * 212, 92 + j * 102];
        if (bad) {
          g.strokeStyle = '#74403a';
          g.lineWidth = 3;
          g.strokeRect(x, y, 200, 90);
        } else {
          bar(x, y, 200, 90, ['#cfe3f5', '#f8dfb4', '#d6ecd7', '#f6d2c8'][(i * 3 + j) % 4], 10);
          bar(x + 14, y + 20, 34, 34, ['#5b89b5', '#c08a2c', '#5c9a68', '#c8664f'][(i * 3 + j) % 4]);
          bar(x + 60, y + 24, 86 + ((i * 37 + j * 23) % 40), 11, '#4a5560');
          bar(x + 60, y + 46, 60 + ((i * 29 + j * 41) % 50), 9, '#9aa5ae');
        }
      }
    if (bad) {
      bar(150, 210, 610, 116, '#ff5a3c', 16);
      say('Database not found', 206, 284, 50, '#2c0d08');
    }
  } else if (name === 'guard') {
    bar(0, 0, w, h, '#17281f', 0);
    say('Delete everything?', 44, 150, 72, '#d5f7de');
    bar(44, 210, w - 88, 160, '#4fd07a', 18);
    say('Refused', 220, 320, 84, '#10301c');
  } else if (name === 'bugs' || name === 'bugs-done') {
    const ok = name === 'bugs-done';
    bar(0, 0, w, h, '#fbf8f1', 0);
    say('Bug list', 34, 78, 54, '#2b2a33', `400 54px ${S}`);
    ['Logins reset', 'Schedule', 'Export', 'Uploads', 'Old data', 'Sorting'].forEach((l, i) => {
      const y = 116 + i * 82;
      bar(34, y, 48, 48, ok ? '#3f9a58' : '#f3c3b6', 10);
      say(l, 104, y + 38, 38, ok ? '#5d6b62' : '#2b2a33');
      if (!ok) return;
      g.strokeStyle = '#fff';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(45, y + 25);
      g.lineTo(55, y + 36);
      g.lineTo(71, y + 13);
      g.stroke();
    });
  } else if (name === 'jot') {
    // notes scribbled during the visit
    bar(0, 0, w, h, '#fbf3cf', 0);
    g.strokeStyle = '#4c62c9';
    g.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      for (let x = 0; x < 130 + ((i * 67) % 110); x += 6) g.lineTo(28 + x, 50 + i * 50 + Math.sin(x * 0.42 + i) * 9 * Math.sin(x * 0.09 + i * 2));
      g.stroke();
    }
  } else if (name === 'lab') {
    bar(0, 0, w, h, '#fff', 0);
    say('Lab report', 22, 50, 36, '#24465f', `400 36px ${S}`);
    for (let i = 0; i < 7; i++) {
      bar(22, 84 + i * 42, 70 + ((i * 31) % 40), 11, '#7a8894');
      bar(146, 84 + i * 42, 130, 11, '#dfe6ea');
      bar(160 + ((i * 47) % 86), 79 + i * 42, 21, 21, i === 3 ? '#d9534a' : '#4f9a63');
    }
  } else if (name === 'recycle') {
    // three arrows that follow each other
    bar(0, 0, w, h, '#3f7fa8', 0);
    g.strokeStyle = g.fillStyle = '#fff';
    g.lineWidth = 26;
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - 1.35;
      g.beginPath();
      g.arc(128, 128, 78, a, a + 1.35);
      g.stroke();
      const e = a + 1.35;
      const [x, y] = [128 + Math.cos(e) * 78, 128 + Math.sin(e) * 78];
      g.beginPath();
      g.moveTo(x + Math.cos(e) * 36, y + Math.sin(e) * 36);
      g.lineTo(x - Math.cos(e) * 36, y - Math.sin(e) * 36);
      g.lineTo(x - Math.sin(e) * 44, y + Math.cos(e) * 44);
      g.fill();
    }
  } else if (name.startsWith('inv-')) {
    // three printed layouts and one written by hand
    const k = name.slice(4);
    bar(0, 0, w, h, k === 'c' ? '#fdf6dc' : '#fff', 0);
    if (k === 'hand') {
      say('Invoice', 26, 58, 44, '#2d4a80', `italic 400 44px ${S}`);
      g.strokeStyle = '#2d4a80';
      g.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        for (let x = 0; x < 110 + ((i * 53) % 90); x += 6) g.lineTo(26 + x, 104 + i * 46 + Math.sin(x * 0.4 + i) * 9 * Math.sin(x * 0.08 + i * 2));
        g.stroke();
      }
    } else {
      const c = { a: '#3f7fa8', b: '#5f9791', c: '#c0562f' }[k]!;
      if (k === 'a') bar(0, 0, w, 74, c, 0);
      if (k === 'b') bar(0, 0, 66, h, c, 0);
      if (k === 'c') bar(176, 24, 96, 96, c);
      say('Invoice', k === 'b' ? 84 : 22, k === 'c' ? 62 : 50, 38, k === 'a' ? '#fff' : '#2b2a33');
      for (let i = 0; i < 6; i++) {
        const x = k === 'b' ? 84 : 22;
        bar(x, 146 + i * 34, 80 + ((i * 43) % 60), 11, '#8d989c');
        bar(w - 76, 146 + i * 34, 52, 11, '#5b6b6a');
      }
    }
  } else if (name === 'job-plan') {
    // one agent writes up product work
    bar(0, 0, w, h, '#fbf8f1', 26);
    for (let i = 0; i < 3; i++) {
      bar(34, 44 + i * 64, 40, 40, '#3f86b0', 10);
      bar(94, 56 + i * 64, 128 - ((i * 31) % 50), 17, '#4a4553');
    }
  } else if (name === 'job-code') {
    // the other writes code
    bar(0, 0, w, h, '#20222e', 26);
    g.textAlign = 'center';
    say('</>', 128, 166, 112, '#f0c24b', `700 112px ${F}`);
    g.textAlign = 'left';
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
      if (i === 4) say('Already saved', 536, y + 38, 21, '#c0401f');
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
    say('Built', 34, 74, 48, '#23303a', `400 48px ${S}`);
    ['Clinic', 'Pilates', 'Portal', 'Certificates'].forEach((l, i) => {
      const y = 112 + i * 94;
      bar(28, y, w - 56, 76, '#fff', 14);
      bar(50, y + 22, 32, 32, ['#5169e3', '#5d7a5c', '#c8664f', '#4f9a63'][i], 9);
      say(l, 104, y + 48, 28, '#23303a');
      bar(400, y + 32, 240 + ((i * 53) % 110), 12, '#d3d6da');
    });
  } else if (name === 'slack' || name === 'slack-wait') {
    // a request, the agent's plan, and the button that only a person can press
    const ok = name === 'slack';
    bar(0, 0, w, h, '#fff', 0);
    bar(0, 0, 74, h, '#4b3a57', 0);
    bar(98, 30, 62, 62, '#8c4a6b', 14);
    bar(180, 34, 110, 14, '#4a4553');
    say('Fix the report date', 180, 88, 36, '#2b2a33');
    bar(98, 146, 62, 62, '#e27a5c', 14);
    bar(180, 150, 130, 14, '#4a4553');
    say(ok ? 'Fixed and tested' : 'Plan is ready', 180, 204, 36, '#2b2a33');
    bar(180, 246, 380, 84, ok ? '#2f8a4c' : '#fdeccd', 16);
    say(ok ? 'Approved' : 'Waiting for a yes', ok ? 282 : 212, 301, 40, ok ? '#fff' : '#80520a');
    for (let i = 0; i < 2; i++) bar(180, 372 + i * 34, 300 - i * 90, 13, '#d8d3de');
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
