const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const html = path.join(__dirname, "relatorio.html");
const pdf = path.join(__dirname, "Relatorio_Campanhas_Meta.pdf");

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome-stable",
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  await page.goto(`file://${html}`, { waitUntil: "networkidle0" });
  await page.emulateMediaType("screen");
  await page.pdf({
    path: pdf,
    format: "A4",
    printBackground: true,
    margin: { top: 10, bottom: 10, left: 10, right: 10 },
    displayHeaderFooter: false,
  });
  await browser.close();
  console.log("PDF gerado:", pdf, "bytes:", fs.statSync(pdf).size);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
