// Builds an editable Word (.docx) version of a submittal in the browser.
// Loaded only when someone clicks "Download Word", so it adds nothing to page load.
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { Submittal } from "./submittal";

const INK = "14163A";
const MIST = "4A4E6E";
const VIOLET = "5B3FD6";
const LINE = "D9DBE7";
const STATUS = {
  met: { label: "Met", color: "11683C", fill: "E7F4EC" },
  partial: { label: "Partial", color: "9A5B00", fill: "FDF1DE" },
  gap: { label: "Gap", color: "B42318", fill: "FDE8E6" },
} as const;
const FIT_COLOR: Record<string, string> = {
  "Strong fit": "11683C",
  "Good fit": "11683C",
  "Partial fit": "9A5B00",
  "Weak fit": "B42318",
};
const FONT = "Calibri";
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };

export type DocxInput = {
  s: Submittal;
  agency: string;
  logo: string;
  name: string;
  contact: string[];
  showContact: boolean;
  madeWith: boolean;
  madeWithUrl: string;
};

function run(text: string, opts: { bold?: boolean; size?: number; color?: string; italics?: boolean } = {}) {
  return new TextRun({ text, font: FONT, size: opts.size ?? 21, color: opts.color ?? INK, bold: opts.bold, italics: opts.italics });
}

function heading(text: string) {
  return new Paragraph({
    spacing: { before: 280, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: LINE, space: 2 } },
    children: [run(text, { bold: true, size: 24, color: VIOLET })],
  });
}

function bullet(text: string) {
  return new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(text)] });
}

// Turns the logo (data URL or web address) into PNG bytes Word can hold, scaled to fit the header.
async function logoImage(src: string): Promise<ImageRun | null> {
  if (!src) return null;
  try {
    const blob = await (await fetch(src)).blob();
    const url = URL.createObjectURL(blob);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const w0 = img.naturalWidth || 300;
    const h0 = img.naturalHeight || 100;
    const canvas = document.createElement("canvas");
    const k = Math.min(1, 900 / w0);
    canvas.width = Math.round(w0 * k);
    canvas.height = Math.round(h0 * k);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (!png) return null;
    const scale = Math.min(180 / w0, 48 / h0);
    return new ImageRun({
      type: "png",
      data: new Uint8Array(await png.arrayBuffer()),
      transformation: { width: Math.round(w0 * scale), height: Math.round(h0 * scale) },
    });
  } catch {
    return null; // A logo we cannot read should not stop the download
  }
}

export async function buildSubmittalDocx(d: DocxInput): Promise<Blob> {
  const { s } = d;
  const logo = await logoImage(d.logo);
  const fitColor = FIT_COLOR[s.fit_rating] ?? INK;

  const left: Paragraph[] = [];
  if (logo) left.push(new Paragraph({ spacing: { after: 80 }, children: [logo] }));
  left.push(new Paragraph({ children: [run(d.agency || "Candidate submittal", { size: 18, color: MIST })] }));
  left.push(new Paragraph({ spacing: { before: 40 }, children: [run(d.name, { bold: true, size: 36 })] }));
  left.push(new Paragraph({ children: [run(s.headline, { size: 22, color: MIST })] }));
  if (d.contact.length) left.push(new Paragraph({ spacing: { before: 60 }, children: [run(d.contact.join("  |  "), { size: 18, color: MIST })] }));

  const header = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({ width: { size: 72, type: WidthType.PERCENTAGE }, borders: NO_BORDERS, children: left }),
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            children: [
              new Paragraph({ alignment: AlignmentType.RIGHT, children: [run(s.fit_rating, { bold: true, size: 26, color: fitColor })] }),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [run(`${s.musts_met} of ${s.musts_total} must-haves`, { size: 18, color: MIST })],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const cellBorder = { style: BorderStyle.SINGLE, size: 4, color: LINE };
  const reqTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { top: cellBorder, bottom: cellBorder, left: NONE, right: NONE, insideHorizontal: cellBorder, insideVertical: NONE },
    rows: s.requirements.map(
      (r) =>
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 13, type: WidthType.PERCENTAGE },
              margins: { top: 80, bottom: 80, left: 80, right: 80 },
              shading: { type: ShadingType.CLEAR, color: "auto", fill: STATUS[r.status].fill },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  children: [run(STATUS[r.status].label, { bold: true, size: 18, color: STATUS[r.status].color })],
                }),
              ],
            }),
            new TableCell({
              width: { size: 87, type: WidthType.PERCENTAGE },
              margins: { top: 80, bottom: 80, left: 140, right: 80 },
              children: [
                new Paragraph({ children: [run(r.requirement, { bold: true })] }),
                ...(r.evidence ? [new Paragraph({ children: [run(r.evidence, { size: 19, color: MIST })] })] : []),
              ],
            }),
          ],
        }),
    ),
  });

  const body: (Paragraph | Table)[] = [
    header,
    heading("Why this candidate"),
    new Paragraph({ children: [run(s.why_this_candidate)] }),
    heading("Requirements match"),
    reqTable,
    heading("Skills"),
    ...s.skills.map(
      (g) => new Paragraph({ spacing: { after: 60 }, children: [run(`${g.category}: `, { bold: true }), run(g.items.join(", "))] }),
    ),
    heading("Relevant experience"),
  ];
  for (const x of s.experience) {
    body.push(
      new Paragraph({
        spacing: { before: 120, after: 40 },
        keepNext: true,
        children: [run(`${x.title}, ${x.company}`, { bold: true }), ...(x.dates ? [run(`   ${x.dates}`, { size: 19, color: MIST })] : [])],
      }),
      ...x.highlights.map(bullet),
    );
  }
  if (s.education.length) body.push(heading("Education"), ...s.education.map(bullet));
  if (s.certifications.length) body.push(heading("Certifications"), ...s.certifications.map(bullet));

  body.push(
    new Paragraph({
      spacing: { before: 360 },
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 6 } },
      children: [
        run(`Submitted by ${d.agency || "our agency"}${d.showContact ? "" : "  ·  Contact details available on request"}`, {
          size: 18,
          color: MIST,
        }),
      ],
    }),
  );
  if (d.madeWith) {
    body.push(
      new Paragraph({
        children: [
          new ExternalHyperlink({
            link: d.madeWithUrl,
            children: [new TextRun({ text: "Made using submitpro.io", font: FONT, size: 16, color: MIST })],
          }),
        ],
      }),
    );
  }

  const doc = new Document({
    creator: d.agency || "SubmitPro",
    title: `Submittal - ${d.name}`,
    styles: { default: { document: { run: { font: FONT, size: 21, color: INK } } } },
    sections: [{ properties: { page: { margin: { top: 1000, bottom: 1000, left: 1100, right: 1100 } } }, children: body }],
  });
  return Packer.toBlob(doc);
}
