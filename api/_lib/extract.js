/* CV text extraction for PDF (unpdf) and DOCX (jszip).
   Ported from the Witalentpool CV checker. */
import JSZip from "jszip";
class ExtractionError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
  code;
}
async function extractCv(bytes, mime, fileName) {
  const isPdf = mime === "application/pdf" || /\.pdf$/i.test(fileName);
  const isDocx = /wordprocessingml/.test(mime) || /\.docx$/i.test(fileName);
  if (isPdf) return extractPdf(bytes);
  if (isDocx) return extractDocx(bytes);
  throw new ExtractionError("unsupported", "Only PDF and DOCX files are supported.");
}
async function extractPdf(bytes) {
  const head = new TextDecoder().decode(bytes.slice(0, 5));
  if (head !== "%PDF-") throw new ExtractionError("corrupt", "This file does not look like a valid PDF.");
  const { getDocumentProxy, extractText } = await import("unpdf");
  let pdf;
  try {
    pdf = await getDocumentProxy(new Uint8Array(bytes));
  } catch (e) {
    const name = e?.name ?? "";
    if (/Password/i.test(name) || /password/i.test(String(e))) {
      throw new ExtractionError("password", "This PDF is password-protected. Please remove the password and upload again.");
    }
    throw new ExtractionError("corrupt", "We couldn't open this PDF. It may be corrupted.");
  }
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  const pages = text;
  const firstLines = pages.map((p) => p.trim().split("\n")[0]?.trim()).filter(Boolean);
  const headerFooterText = totalPages > 1 && new Set(firstLines).size < firstLines.length;
  const joined = pages.join("\n\n").replace(/[ \t]+\n/g, "\n").trim();
  const shortLines = joined.split("\n").filter((l) => l.trim().length > 0 && l.trim().length < 18).length;
  const lines = joined.split("\n").filter((l) => l.trim()).length || 1;
  return {
    text: joined,
    method: "pdf_text",
    pages: totalPages,
    signals: { headerFooterText, tables: false, images: 0, columnsLikely: shortLines / lines > 0.45 }
  };
}
async function extractDocx(bytes) {
  if (bytes[0] !== 80 || bytes[1] !== 75) throw new ExtractionError("corrupt", "This file does not look like a valid DOCX document.");
  let zip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw new ExtractionError("corrupt", "We couldn't open this DOCX file. It may be corrupted or password-protected.");
  }
  const doc = zip.file("word/document.xml");
  if (!doc) {
    if (zip.file("EncryptedPackage")) throw new ExtractionError("password", "This document is password-protected.");
    throw new ExtractionError("corrupt", "This DOCX file is missing its main document.");
  }
  const xml = await doc.async("string");
  const toText = (x) => x.replace(/<w:tab\/>/g, "	").replace(/<w:br[^>]*\/>/g, "\n").replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/\n{3,}/g, "\n\n").trim();
  const headerFiles = Object.keys(zip.files).filter((f) => /word\/(header|footer)\d*\.xml$/.test(f));
  let hf = "";
  for (const f of headerFiles) hf += toText(await zip.file(f).async("string")) + "\n";
  const images = Object.keys(zip.files).filter((f) => f.startsWith("word/media/")).length;
  const body = toText(xml);
  const text = (hf.trim() ? `[Header/footer content]
${hf.trim()}

` : "") + body;
  return {
    text,
    method: "docx_xml",
    signals: {
      headerFooterText: hf.trim().length > 0,
      tables: /<w:tbl>/.test(xml),
      images,
      columnsLikely: /<w:cols [^>]*w:num="[2-9]"/.test(xml)
    }
  };
}
export {
  ExtractionError,
  extractCv
};
