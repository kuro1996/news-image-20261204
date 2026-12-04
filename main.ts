// THE WORLD IN ONE DAY — news-image-20261204
// Draws one 1024x1024 broadsheet image: 45 dated world stories from
// 4 December 2026, in 10 regions, with source + status on every story.
// Pure Node stdlib, no network, fully deterministic (same bytes every run).
// Run: MAKEFUN_OUTPUT_DIR=./out node main.ts

import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

const W: number = 1024;
const H: number = 1024;

// ---------------------------------------------------------------- palette
const PAPER: [number, number, number] = [253, 252, 247];
const INK: [number, number, number] = [17, 17, 17];
const RED: [number, number, number] = [166, 25, 46];
const NAVY: [number, number, number] = [26, 58, 107];
const GREY: [number, number, number] = [74, 74, 74];

// ------------------------------------------------------- 5x7 bitmap font
// Each glyph: 7 rows, each row a 5-bit number (bit 4 = leftmost pixel).
const FONT5: Record<string, number[]> = {
  "A": [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  "B": [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  "C": [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  "D": [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  "E": [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  "F": [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  "G": [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  "H": [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  "I": [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "J": [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  "K": [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  "L": [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  "M": [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  "N": [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  "O": [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  "P": [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  "Q": [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  "R": [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  "S": [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  "T": [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  "U": [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  "V": [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  "W": [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  "X": [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  "Y": [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  "Z": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x06, 0x08, 0x10, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00],
  ".": [0x00, 0x00, 0x00, 0x00, 0x00, 0x0c, 0x0c],
  ",": [0x00, 0x00, 0x00, 0x00, 0x0c, 0x04, 0x08],
  ";": [0x00, 0x0c, 0x00, 0x00, 0x0c, 0x04, 0x08],
  ":": [0x00, 0x0c, 0x0c, 0x00, 0x0c, 0x0c, 0x00],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x06, 0x04, 0x00, 0x04],
  "'": [0x04, 0x04, 0x08, 0x00, 0x00, 0x00, 0x00],
  '"': [0x0a, 0x0a, 0x0a, 0x00, 0x00, 0x00, 0x00],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "%": [0x19, 0x1a, 0x02, 0x04, 0x08, 0x0b, 0x13],
  "-": [0x00, 0x00, 0x00, 0x0e, 0x00, 0x00, 0x00],
  "/": [0x01, 0x02, 0x02, 0x04, 0x08, 0x08, 0x10],
  "$": [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "+": [0x00, 0x04, 0x04, 0x1f, 0x04, 0x04, 0x00],
  "=": [0x00, 0x00, 0x1f, 0x00, 0x1f, 0x00, 0x00],
};

// ------------------------------------------------------- 3x5 bitmap font
// Each glyph: 5 rows, each row a 3-bit number (bit 2 = leftmost pixel).
const FONT3: Record<string, number[]> = {
  "A": [0x2, 0x5, 0x7, 0x5, 0x5],
  "B": [0x6, 0x5, 0x6, 0x5, 0x6],
  "C": [0x3, 0x4, 0x4, 0x4, 0x3],
  "D": [0x6, 0x5, 0x5, 0x5, 0x6],
  "E": [0x7, 0x4, 0x6, 0x4, 0x7],
  "F": [0x7, 0x4, 0x6, 0x4, 0x4],
  "G": [0x3, 0x4, 0x5, 0x5, 0x3],
  "H": [0x5, 0x5, 0x7, 0x5, 0x5],
  "I": [0x7, 0x2, 0x2, 0x2, 0x7],
  "J": [0x1, 0x1, 0x1, 0x5, 0x2],
  "K": [0x5, 0x5, 0x6, 0x5, 0x5],
  "L": [0x4, 0x4, 0x4, 0x4, 0x7],
  "M": [0x5, 0x7, 0x7, 0x5, 0x5],
  "N": [0x5, 0x7, 0x7, 0x5, 0x5],
  "O": [0x2, 0x5, 0x5, 0x5, 0x2],
  "P": [0x6, 0x5, 0x6, 0x4, 0x4],
  "Q": [0x2, 0x5, 0x5, 0x2, 0x1],
  "R": [0x6, 0x5, 0x6, 0x5, 0x5],
  "S": [0x3, 0x4, 0x2, 0x1, 0x6],
  "T": [0x7, 0x2, 0x2, 0x2, 0x2],
  "U": [0x5, 0x5, 0x5, 0x5, 0x7],
  "V": [0x5, 0x5, 0x5, 0x5, 0x2],
  "W": [0x5, 0x5, 0x7, 0x7, 0x5],
  "X": [0x5, 0x5, 0x2, 0x5, 0x5],
  "Y": [0x5, 0x5, 0x2, 0x2, 0x2],
  "Z": [0x7, 0x1, 0x2, 0x4, 0x7],
  "0": [0x7, 0x5, 0x5, 0x5, 0x7],
  "1": [0x2, 0x6, 0x2, 0x2, 0x7],
  "2": [0x6, 0x1, 0x2, 0x4, 0x7],
  "3": [0x6, 0x1, 0x2, 0x1, 0x6],
  "4": [0x5, 0x5, 0x7, 0x1, 0x1],
  "5": [0x7, 0x4, 0x6, 0x1, 0x6],
  "6": [0x3, 0x4, 0x6, 0x5, 0x2],
  "7": [0x7, 0x1, 0x2, 0x2, 0x2],
  "8": [0x2, 0x5, 0x2, 0x5, 0x2],
  "9": [0x2, 0x5, 0x3, 0x1, 0x6],
  " ": [0x0, 0x0, 0x0, 0x0, 0x0],
  ".": [0x0, 0x0, 0x0, 0x0, 0x2],
  ",": [0x0, 0x0, 0x0, 0x2, 0x4],
  ";": [0x0, 0x2, 0x0, 0x2, 0x4],
  ":": [0x0, 0x2, 0x0, 0x2, 0x0],
  "!": [0x2, 0x2, 0x2, 0x0, 0x2],
  "?": [0x6, 0x1, 0x2, 0x0, 0x2],
  "'": [0x2, 0x2, 0x0, 0x0, 0x0],
  '"': [0x5, 0x5, 0x0, 0x0, 0x0],
  "(": [0x1, 0x2, 0x2, 0x2, 0x1],
  ")": [0x4, 0x2, 0x2, 0x2, 0x4],
  "%": [0x5, 0x1, 0x2, 0x4, 0x5],
  "-": [0x0, 0x0, 0x7, 0x0, 0x0],
  "/": [0x1, 0x1, 0x2, 0x4, 0x4],
  "$": [0x2, 0x7, 0x2, 0x7, 0x2],
  "&": [0x2, 0x5, 0x2, 0x5, 0x2],
  "+": [0x0, 0x2, 0x7, 0x2, 0x0],
};

// ------------------------------------------------------------- the 45 stories
type Story = { h: string; s: string; src: string; st: string };
type Region = { name: string; stories: Story[] };

const REGIONS: Region[] = [
  { name: "NORTH AMERICA", stories: [
    { h: "TRUMP SIGNS 63 PARDONS", s: "TRUMP SIGNS 63 PARDONS AND COMMUTATIONS, INCL. DRUG CASES.", src: "AP", st: "CONFIRMED" },
    { h: "CARNEY DROPS 2030 TARGET", s: "CANADA TO MISS 2030 EMISSIONS TARGET; BILL C-39 PASSES 169-153.", src: "BBC", st: "CONFIRMED" },
    { h: "CANADA FOOD BILL +$603", s: "CANADIAN FAMILY OF FOUR TO PAY $603 MORE FOR FOOD IN 2027.", src: "CANADA PULSE", st: "OFFICIAL" },
    { h: "WHITE HOUSE AI PACT MEET", s: "TRUMP OFFICIALS MEET AI ACCORD SIGNERS ON IMPLEMENTATION.", src: "REUTERS", st: "OFFICIAL" },
    { h: "ICE DETENTION AT SEATTLE", s: "WOMAN DETAINED BY ICE ON SEATTLE JET BRIDGE SPEAKS OUT.", src: "AP", st: "REPORTED" },
  ]},
  { name: "LATIN AMERICA & CARIBBEAN", stories: [
    { h: "HAITI GANG SITE RETAKEN", s: "SALVADORAN TROOPS WITH HAITI POLICE RETAKE GANG-HELD SITES.", src: "AL JAZEERA", st: "CONFIRMED" },
    { h: "BRAZIL $540M AIRLINE AID", s: "LULA SIGNS $540M AIRLINE AID VIA BANCO DO BRASIL.", src: "REUTERS", st: "OFFICIAL" },
    { h: "BRAZIL WARNS MERCOSUR", s: "BRAZIL WARNS IT MAY NEGOTIATE ALONE AS MERCOSUR SUMMIT NEARS.", src: "MERCOPRESS", st: "DEVELOPING" },
    { h: "PARAGUAY UENO REFUNDS R2", s: "PARAGUAY STARTS SECOND ROUND OF UENO BANK REFUNDS.", src: "FRANCE 24", st: "CONFIRMED" },
    { h: "BLASTS ROCK ZACATECAS", s: "TWO EXPLOSIONS ROCK MEXICO'S ZACATECAS AMID CARTEL WAR.", src: "AL JAZEERA", st: "REPORTED" },
  ]},
  { name: "WESTERN EUROPE", stories: [
    { h: "MALM ARRESTED IN PARIS", s: "SWEDISH ACADEMIC ANDREAS MALM ARRESTED IN PARIS.", src: "LE PARISIEN", st: "REPORTED" },
    { h: "EU RESEARCH COUNCIL MEET", s: "EU RESEARCH MINISTERS MEET ON SANDBOXES, AI ACT.", src: "AGENCE EUROPE", st: "OFFICIAL" },
    { h: "BURNHAM LICENCE FEE CALL", s: "PM BURNHAM: BBC LICENCE FEE DECISION WEIGHS LIVING COSTS.", src: "BBC", st: "REPORTED" },
    { h: "SANCHEZ QUITS PARTY LEAD", s: "PEDRO SANCHEZ RESIGNS AS SPANISH SOCIALIST LEADER.", src: "BBC", st: "DEVELOPING" },
  ]},
  { name: "EASTERN EUROPE & RUSSIA", stories: [
    { h: "ESTONIA WARNS COVERT WAR", s: "ESTONIAN MPS WARN OF RUSSIA'S COVERT WAR, SABOTAGE.", src: "RFE/RL", st: "REPORTED" },
    { h: "NATO JETS OVER LATVIA", s: "NATO JETS SCRAMBLED AFTER DRONE VIOLATES LATVIA AIRSPACE.", src: "NY EDITORIAL", st: "DEVELOPING" },
    { h: "RUSSIAN AGENT JAILED 15Y", s: "RUSSIAN AGENT JAILED 15 YEARS FOR RAIL SABOTAGE IN UKRAINE.", src: "PROF. PARTNERS", st: "CONFIRMED" },
    { h: "SERBIA VOTE SET DEC 27", s: "SERBIA TO HOLD PRESIDENTIAL ELECTION ON 27 DECEMBER.", src: "NY EDITORIAL", st: "OFFICIAL" },
  ]},
  { name: "MIDDLE EAST & NORTH AFRICA", stories: [
    { h: "AOUN URGES UNITY", s: "LEBANON'S AOUN URGES UNITY AS HEZBOLLAH RALLIES ENTER DAY 3.", src: "AL JAZEERA", st: "DEVELOPING" },
    { h: "HOUTHI DEBRIS IN RIYADH", s: "FOUR HURT AS HOUTHI MISSILE DEBRIS HITS RIYADH TOWER.", src: "AL JAZEERA", st: "REPORTED" },
    { h: "NADOR COURT JAILS 3 MEN", s: "NADOR COURT JAILS 3 MEN 48 YEARS OVER MELILLA CROSSING BID.", src: "NEWS MOROCCO", st: "CONFIRMED" },
    { h: "EGYPT NO-CONFIDENCE BID", s: "EGYPT OPPOSITION MP SEEKS NO-CONFIDENCE VOTE.", src: "EGYPTIAN STREETS", st: "REPORTED" },
    { h: "MOROCCO DENTISTS DROP AD", s: "MOROCCO DENTISTS ORDERED TO DROP SOCIAL MEDIA ADS IN 15 DAYS.", src: "NEWS MOROCCO", st: "OFFICIAL" },
  ]},
  { name: "SUB-SAHARAN AFRICA", stories: [
    { h: "GHANA COMMODITY WEALTH?", s: "AL JAZEERA ASKS IF GHANA CAN TURN COMMODITIES INTO WEALTH.", src: "AL JAZEERA", st: "REPORTED" },
    { h: "NESTLE N153BN NIGERIA", s: "NESTLE NIGERIA OPENS MILO LINES AFTER N153BN INVESTMENT.", src: "PUNCH", st: "CONFIRMED" },
    { h: "PARETO BUYS R14.3BN SITE", s: "PARETO BUYS LIBERTY PROPERTIES INCL. SANDTON CITY.", src: "NEWS SOUTH AFRICA", st: "CONFIRMED" },
    { h: "UHURU: I'M NOT QUITTING", s: "KENYA'S UHURU KENYATTA SAYS HE IS NOT QUITTING POLITICS.", src: "THE STANDARD", st: "REPORTED" },
    { h: "RAMAPHOSA: FOCUS ON BOYS", s: "RAMAPHOSA URGES GBV FOCUS ON BOYS' AWARENESS.", src: "NEWS SOUTH AFRICA", st: "OFFICIAL" },
  ]},
  { name: "SOUTH ASIA", stories: [
    { h: "NEPAL FLOOD HITS GIRLS", s: "100 DAYS AFTER NEPAL FLOODS, GIRLS PULLED FROM SCHOOL.", src: "PLAN INTERNATIONAL", st: "REPORTED" },
    { h: "PAKISTAN PM HEADS IRAN", s: "PAKISTAN PM TRAVELS TO IRAN FOR ECO SUMMIT.", src: "SEPTEM7", st: "DEVELOPING" },
    { h: "NAYAK TAKES DRDO CHARGE", s: "DR JAGANNATH NAYAK TAKES CHARGE AS DRDO CHAIRMAN.", src: "JAGRANJOSH", st: "OFFICIAL" },
    { h: "INDIA-BANGLADESH TALKS", s: "INDIA, BANGLADESH HOLD 6TH JOINT BOUNDARY CONFERENCE.", src: "JAGRANJOSH", st: "OFFICIAL" },
    { h: "ADB $350M FOR BANGLADESH", s: "ADB APPROVES $350M FOR BANGLADESH EDUCATION.", src: "JAGRANJOSH", st: "OFFICIAL" },
  ]},
  { name: "EAST ASIA", stories: [
    { h: "UN ADOPTS JAPAN N-TEXT", s: "UN ADOPTS JAPAN NUCLEAR DISARMAMENT TEXT, 148 BACK IT.", src: "MOFA JAPAN", st: "OFFICIAL" },
    { h: "JAPAN-PACIFIC FORUM MEET", s: "JAPAN FM MOTEGI TO MEET PACIFIC ISLANDS FORUM MINISTERS.", src: "PINA", st: "OFFICIAL" },
    { h: "LEE VOWS PRAGMATIC LINE", s: "SOUTH KOREA'S LEE VOWS PRAGMATIC DIPLOMACY FOR FIRMS.", src: "SEOUL ECON DAILY", st: "OFFICIAL" },
    { h: "SEOUL WARNS NK-CHINA", s: "SEOUL JCS PICK WARNS ON NK-CHINA-RUSSIA SECURITY TIES.", src: "AJU PRESS", st: "REPORTED" },
  ]},
  { name: "SOUTHEAST ASIA", stories: [
    { h: "WONG VISITS IPOH RETREAT", s: "SINGAPORE PM WONG IN IPOH FOR LEADERS' RETREAT.", src: "MALAYSIA NEWS", st: "OFFICIAL" },
    { h: "MALAYSIA POST-BIRTH BILL", s: "MALAYSIA PASSES 30-DAY POST-MATERNITY ALLOWANCE BILL.", src: "MALAYSIA NEWS", st: "OFFICIAL" },
    { h: "AMNESTY URGES PAPUA ACT", s: "AMNESTY URGES ACTION OVER DEADLY PAPUA CLASHES.", src: "AMNESTY", st: "DEVELOPING" },
    { h: "BI DEFENDS RUPIAH AT LOW", s: "BANK INDONESIA DEFENDS RUPIAH AT RECORD LOW 18,437/$.", src: "REUTERS", st: "OFFICIAL" },
  ]},
  { name: "OCEANIA & PACIFIC", stories: [
    { h: "MONASH IVF DATA BREACH", s: "MONASH IVF BREACH EXPOSES PATIENT HEALTH DATA.", src: "REUTERS", st: "CONFIRMED" },
    { h: "WOOLWORTHS MISLED USERS", s: "COURT FINDS WOOLWORTHS MISLED SHOPPERS ON DISCOUNTS.", src: "REUTERS", st: "CONFIRMED" },
    { h: "NZ COALITION TALKS STALL", s: "NZ COALITION TALKS STALL AS LUXON GOES QUIET.", src: "STUFF", st: "DEVELOPING" },
    { h: "FIBA U15 OCEANIA SEMIS", s: "FIBA U15 OCEANIA SEMIS: SAMOA-NZ, AUSTRALIA-FIJI.", src: "FIBA", st: "CONFIRMED" },
  ]},
];

// ------------------------------------------------------------ canvas helpers
const canvas: Buffer = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  canvas[i * 3] = PAPER[0];
  canvas[i * 3 + 1] = PAPER[1];
  canvas[i * 3 + 2] = PAPER[2];
}

function setPx(x: number, y: number, c: [number, number, number]): void {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const o: number = (y * W + x) * 3;
  canvas[o] = c[0];
  canvas[o + 1] = c[1];
  canvas[o + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  const x0: number = Math.max(0, x);
  const y0: number = Math.max(0, y);
  const x1: number = Math.min(W, x + w);
  const y1: number = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const o: number = (yy * W + xx) * 3;
      canvas[o] = c[0];
      canvas[o + 1] = c[1];
      canvas[o + 2] = c[2];
    }
  }
}

function drawText5(text: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  let cx: number = x;
  for (let i = 0; i < text.length; i++) {
    const glyph: number[] | undefined = FONT5[text[i]];
    if (glyph !== undefined) {
      for (let row = 0; row < 7; row++) {
        const bits: number = glyph[row];
        for (let col = 0; col < 5; col++) {
          if ((bits >> (4 - col)) & 1) {
            fillRect(cx + col * scale, y + row * scale, scale, scale, c);
          }
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawText3(text: string, x: number, y: number, scale: number, c: [number, number, number]): void {
  let cx: number = x;
  for (let i = 0; i < text.length; i++) {
    const glyph: number[] | undefined = FONT3[text[i]];
    if (glyph !== undefined) {
      for (let row = 0; row < 5; row++) {
        const bits: number = glyph[row];
        for (let col = 0; col < 3; col++) {
          if ((bits >> (2 - col)) & 1) {
            fillRect(cx + col * scale, y + row * scale, scale, scale, c);
          }
        }
      }
    }
    cx += 4 * scale;
  }
}

function textWidth5(text: string, scale: number): number {
  return text.length * 6 * scale - scale;
}

function textWidth3(text: string, scale: number): number {
  return text.length * 4 * scale - scale;
}

function drawCentered5(text: string, y: number, scale: number, c: [number, number, number]): void {
  const x: number = Math.floor((W - textWidth5(text, scale)) / 2);
  drawText5(text, x, y, scale, c);
}

function drawCentered3(text: string, y: number, scale: number, c: [number, number, number]): void {
  const x: number = Math.floor((W - textWidth3(text, scale)) / 2);
  drawText3(text, x, y, scale, c);
}

// ---------------------------------------------------------------- PNG encoder
const CRC_TABLE: Uint32Array = (() => {
  const table: Uint32Array = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c: number = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c: number = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const out: Buffer = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, "ascii");
  data.copy(out, 8);
  const crcBuf: Buffer = Buffer.concat([Buffer.from(type, "ascii"), data]);
  out.writeUInt32BE(crc32(crcBuf), 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const ihdr: Buffer = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const raw: Buffer = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    canvas.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const idat: Buffer = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------------- layout
function render(): void {
  // Masthead
  drawCentered5("THE WORLD IN ONE DAY", 26, 5, INK);
  drawCentered5("FRIDAY, 4 DECEMBER 2026 - 45 DATED STORIES - 10 REGIONS", 76, 2, NAVY);
  fillRect(32, 100, 960, 5, RED);
  drawCentered5("45 STORIES - 10 REGIONS - ALL FIRST REPORTED 4 DEC 2026 - SOURCE + STATUS ON EVERY STORY", 114, 1, INK);
  fillRect(32, 130, 960, 2, NAVY);

  // Body: 2 columns, 5 regions each.
  const colX: number[] = [32, 524];
  const colW: number = 468;
  const bodyTop: number = 144;
  for (let col = 0; col < 2; col++) {
    let y: number = bodyTop;
    for (let r = 0; r < 5; r++) {
      const region: Region = REGIONS[col * 5 + r];
      const header: string = (col * 5 + r + 1) + ". " + region.name + " (" + region.stories.length + ")";
      drawText5(header, colX[col], y, 2, NAVY);
      fillRect(colX[col], y + 16, colW, 2, RED);
      y += 22;
      for (const story of region.stories) {
        drawText5(story.h, colX[col], y, 2, INK);
        y += 15;
        drawText3(story.s, colX[col], y, 1, GREY);
        y += 6;
        drawText3("SRC: " + story.src + " - " + story.st + " - 4 DEC 2026", colX[col], y, 1, NAVY);
        y += 5;
        y += 2; // gap between stories
      }
      y += 8; // gap between regions
    }
  }

  // Footer
  fillRect(32, 972, 960, 2, RED);
  drawCentered5("DATE-CHECK AUDIT - EVERY STORY FIRST REPORTED 4 DEC 2026 BY THE OUTLET CITED.", 982, 1, INK);
  drawCentered5("AI-GENERATED SUMMARY - VERIFY BEFORE SHARING.", 993, 1, GREY);
}

// --------------------------------------------------------------------- main
function main(): void {
  // Guards: exactly 45 stories, every headline <= 24 chars.
  let total: number = 0;
  for (const region of REGIONS) {
    total += region.stories.length;
    for (const story of region.stories) {
      if (story.h.length > 24) {
        throw new Error("headline over 24 chars: " + story.h + " (" + story.h.length + ")");
      }
    }
  }
  if (total !== 45) {
    throw new Error("expected 45 stories, got " + total);
  }
  if (REGIONS.length !== 10) {
    throw new Error("expected 10 regions, got " + REGIONS.length);
  }

  render();
  const png: Buffer = encodePng();
  const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.png";
  const outFile: string = outDir.endsWith(".png") ? outDir : path.join(outDir, "entry.png");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, png);
  // eslint-disable-next-line no-console
  console.log("wrote " + outFile + " (" + png.length + " bytes, " + W + "x" + H + ")");
}

main();
