// The session deck, built from current data:
//   1. an opening slide (logos, title, date, time, place)
//   2. one numbered slide per person with their name, chapter and need (no leads: those are captured after the session)
import PptxGenJS from "pptxgenjs";
import QRCode from "qrcode";
import { env } from "./env";
import { HBS_LOGO, YPO_LOGO } from "./logos";
import { presenters } from "./repo";
import type { EventData } from "./summaries";
import { eventWhenWhere, localParts } from "./format";
import type { EventRow } from "./types";

const CRIMSON = "A51C30";
const DARK = "2B2B2B";
const GRAY = "6B7280";
const FONT = "Calibri";
const W = 13.33; // LAYOUT_WIDE, inches
const H = 7.5;
const PANEL_W = W * 0.15 * 1.15; // "Up next" column: 15% of the slide, made 15% wider (about 17%)
const PANEL_X = W - PANEL_W;
// Bottom-left "App Download" QR code on each person's slide
const QR_SIZE = 1.05;
const QR_TOP = H - 0.2 - QR_SIZE - 0.3; // leaves room for the label above it

export interface SlideData {
  number: number; // speaking order, from 1
  name: string;
  chapter: string;
  needTitle: string;
  needDescription: string;
}

export function slideData(data: Pick<EventData, "participants" | "needs">): SlideData[] {
  return presenters(data.participants, data.needs).map((p, i) => {
    const need = data.needs.find((n) => n.participant_id === p.id)!;
    return { number: i + 1, name: p.name, chapter: p.chapter, needTitle: need.title, needDescription: need.description };
  });
}

/** The registration link the QR codes point to. */
export function registerUrl(slug: string): string {
  return `${env.appBaseUrl}/e/${slug}/register`;
}

async function qrImage(url: string): Promise<string> {
  const png = await QRCode.toBuffer(url, { type: "png", width: 600, margin: 1, errorCorrectionLevel: "M" });
  return `image/png;base64,${png.toString("base64")}`;
}

export function deckFileName(event: EventRow): string {
  return `YPO-Week2-Lead-Session-${localParts(event.starts_at, event.timezone).date}.pptx`;
}

/** Shrink long text so it fits its box. */
function fitSize(text: string, base: number, min: number, charsAtBase: number): number {
  if (text.length <= charsAtBase) return base;
  return Math.max(min, Math.round(base * Math.sqrt(charsAtBase / text.length)));
}

/** "Hannah Okafor" → "Hannah O." for the Up next column. Single names are left as they are. */
const NAME_SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v", "md", "phd", "dds", "cpa", "esq", "mba", "jd"]);

export function shortName(name: string): string {
  const parts = name.trim().replace(/,/g, " ").split(/\s+/).filter(Boolean);
  // Drop trailing suffixes such as "Jr." or "III" so the initial comes from the surname.
  while (parts.length > 2 && NAME_SUFFIXES.has(parts[parts.length - 1].toLowerCase().replace(/\./g, ""))) parts.pop();
  if (parts.length < 2) return parts[0] ?? "";
  const last = parts[parts.length - 1].replace(/^[^\p{L}]+/u, "");
  return last ? `${parts[0]} ${last[0].toUpperCase()}.` : parts[0];
}

/** The next presenters after this one (5 by default), for the "Up next" panel. */
export function upNext<T extends { number: number }>(people: T[], number: number, count = 5): T[] {
  return people.slice(number, number + count); // number is 1-based, so this starts with the following person
}

function topBar(pptx: PptxGenJS, slide: PptxGenJS.Slide) {
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: 0.18, fill: { color: CRIMSON }, line: { color: CRIMSON } });
}

function logos(slide: PptxGenJS.Slide, x: number, y: number, height: number) {
  const hbsW = (HBS_LOGO.w / HBS_LOGO.h) * height;
  const ypoW = (YPO_LOGO.w / YPO_LOGO.h) * height;
  slide.addImage({ data: HBS_LOGO.data, x, y, w: hbsW, h: height });
  slide.addImage({ data: YPO_LOGO.data, x: x + hbsW + height * 0.4, y, w: ypoW, h: height });
  return hbsW + height * 0.4 + ypoW;
}

export async function buildDeck(event: EventRow, data: EventData): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in, 16:9
  pptx.title = event.title;
  const people = slideData(data);
  const total = people.length;
  const whenWhere = eventWhenWhere({ startsAt: event.starts_at, endsAt: event.ends_at, timezone: event.timezone, location: event.location });
  const link = registerUrl(event.slug);
  const qr = await qrImage(link);

  // 1. Opening slide: logos and event details on the left, a large registration QR code on the right
  {
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    topBar(pptx, slide);
    const leftW = 8.9; // text area, x 0.6 .. 9.5
    const logoH = 1.2;
    const logoW = (HBS_LOGO.w / HBS_LOGO.h) * logoH + logoH * 0.4 + (YPO_LOGO.w / YPO_LOGO.h) * logoH;
    logos(slide, 0.6 + (leftW - logoW) / 2, 0.8, logoH);
    slide.addText("Needs & Leads", { x: 0.6, y: 2.45, w: leftW, h: 1.0, align: "center", fontFace: FONT, fontSize: 50, bold: true, color: CRIMSON });
    slide.addText(event.title, { x: 0.6, y: 3.45, w: leftW, h: 0.55, align: "center", fontFace: FONT, fontSize: 22, color: DARK });
    slide.addText(whenWhere, { x: 0.6, y: 4.0, w: leftW, h: 0.8, align: "center", fontFace: FONT, fontSize: 16, color: GRAY, fit: "shrink" });
    slide.addText(
      [
        { text: "Come up when your number is next", options: { breakLine: true } },
        { text: "Under a minute each", options: { breakLine: true } },
        { text: "Can help? Raise your hand and hold up your name tag", options: {} },
      ],
      { x: 0.6, y: 4.95, w: leftW, h: 1.2, align: "center", fontFace: FONT, fontSize: 16, color: DARK, paraSpaceAfter: 4 },
    );
    slide.addText(`${total} ${total === 1 ? "member" : "members"} sharing needs today`, {
      x: 0.6, y: 6.3, w: leftW, h: 0.4, align: "center", fontFace: FONT, fontSize: 14, italic: true, color: GRAY,
    });
    // QR panel
    slide.addShape(pptx.ShapeType.rect, { x: 9.75, y: 1.2, w: 3.1, h: 5.0, fill: { color: "F9F2F3" }, line: { color: "E8C9CE" } });
    slide.addText("Not registered yet?", { x: 9.75, y: 1.35, w: 3.1, h: 0.45, align: "center", fontFace: FONT, fontSize: 16, bold: true, color: CRIMSON });
    slide.addImage({ data: qr, x: 9.95, y: 1.9, w: 2.7, h: 2.7 });
    slide.addText("Scan to share your need", { x: 9.75, y: 4.75, w: 3.1, h: 0.45, align: "center", fontFace: FONT, fontSize: 15, bold: true, color: DARK });
    slide.addText(link.replace(/^https?:\/\//, ""), { x: 9.85, y: 5.2, w: 2.9, h: 0.85, align: "center", valign: "top", fontFace: FONT, fontSize: 10, color: GRAY, fit: "shrink" });
  }

  // 2. One numbered slide per person
  for (const s of people) {
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };
    topBar(pptx, slide);

    // Speaking number badge + name
    slide.addShape(pptx.ShapeType.ellipse, { x: 0.6, y: 0.5, w: 0.95, h: 0.95, fill: { color: CRIMSON }, line: { color: CRIMSON } });
    slide.addText(String(s.number), { x: 0.6, y: 0.5, w: 0.95, h: 0.95, align: "center", valign: "middle", fontFace: FONT, fontSize: s.number > 99 ? 22 : 30, bold: true, color: "FFFFFF" });
    slide.addText(s.name, { x: 1.75, y: 0.45, w: PANEL_X - 2.15, h: 0.75, fontFace: FONT, fontSize: 38, bold: true, color: CRIMSON, fit: "shrink" });
    if (s.chapter) slide.addText(s.chapter, { x: 1.75, y: 1.12, w: PANEL_X - 2.15, h: 0.4, fontFace: FONT, fontSize: 16, color: GRAY });

    // Need on the left, large enough to read from the back of the room
    const needW = PANEL_X - 0.6 - 0.4;
    slide.addShape(pptx.ShapeType.line, { x: 0.6, y: 1.75, w: needW, h: 0, line: { color: "E5E7EB", width: 1 } });
    // Place the details right under the headline (about 5 characters per inch at 34 pt).
    const titleSize = fitSize(s.needTitle, 36, 22, 70);
    const charsPerLine = needW * 5 * (34 / titleSize);
    const titleLines = Math.min(3, Math.max(1, Math.ceil(s.needTitle.length / charsPerLine)));
    const titleH = titleLines * (titleSize / 72) * 1.25 + 0.15;
    slide.addText(s.needTitle, {
      x: 0.6, y: 2.0, w: needW, h: titleH, fontFace: FONT, bold: true, color: DARK, valign: "top",
      fontSize: titleSize, fit: "shrink",
    });
    if (s.needDescription) {
      const descY = 2.0 + titleH + 0.25;
      slide.addText(s.needDescription, {
        x: 0.6, y: descY, w: needW, h: QR_TOP - 0.15 - descY, fontFace: FONT, color: DARK, valign: "top",
        fontSize: fitSize(s.needDescription, 26, 14, 300), fit: "shrink",
      });
    }

    // Bottom-left corner: "App Download" QR code to the registration page
    slide.addText("App Download", { x: 0.55, y: QR_TOP, w: 2.2, h: 0.28, fontFace: FONT, fontSize: 11, bold: true, color: CRIMSON });
    slide.addImage({ data: qr, x: 0.6, y: QR_TOP + 0.3, w: QR_SIZE, h: QR_SIZE });

    // Right-hand column (about 17% of the slide): "3 of 12", then the next five presenters in large type
    const colW = W - PANEL_X;
    const inX = PANEL_X + 0.2;
    const inW = colW - 0.35;
    slide.addShape(pptx.ShapeType.rect, { x: PANEL_X, y: 0.18, w: colW, h: H - 0.18, fill: { color: "F9F2F3" }, line: { color: "F9F2F3" } });
    slide.addText(
      [
        { text: String(s.number), options: { fontSize: 30, bold: true, color: CRIMSON } },
        { text: ` of ${total}`, options: { fontSize: 18, bold: true, color: CRIMSON } },
      ],
      { x: inX, y: 0.4, w: inW, h: 0.7, fontFace: FONT, valign: "middle" },
    );
    slide.addShape(pptx.ShapeType.line, { x: inX, y: 1.2, w: inW, h: 0, line: { color: "E8C9CE", width: 1 } });
    slide.addText("UP NEXT", { x: inX, y: 1.3, w: inW, h: 0.4, fontFace: FONT, fontSize: 14, bold: true, color: CRIMSON, charSpacing: 2 });
    const next = upNext(people, s.number);
    if (!next.length) {
      slide.addText("Last presenter. Thank you, everyone!", { x: inX, y: 1.8, w: inW, h: 1.4, fontFace: FONT, fontSize: 18, italic: true, color: GRAY, valign: "top" });
    } else {
      next.forEach((p, i) => {
        slide.addText(
          [
            { text: `${p.number}`, options: { fontSize: 24, bold: true, color: i === 0 ? CRIMSON : GRAY, breakLine: true } },
            { text: shortName(p.name), options: { fontSize: 20, bold: i === 0, color: DARK } },
          ],
          { x: inX, y: 1.8 + i * 1.1, w: inW, h: 1.05, fontFace: FONT, valign: "top", fit: "shrink", paraSpaceAfter: 0 },
        );
      });
    }
  }

  const out = await pptx.write({ outputType: "nodebuffer" });
  return out as Buffer;
}
