import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";

const port = process.env.PORTFOLIO_SMOKE_PORT ?? "3118";
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port], {
  stdio: "inherit",
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
});
const closed = once(server, "close");
try {
  let response;
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server.exitCode !== null) break;
    response = await fetch(base, { headers: { "Accept-Language": "en-US" }, signal: AbortSignal.timeout(1500) }).catch(() => null);
    if (response) break;
    await delay(250);
  }
  assert.equal(response?.status, 200, "English home response");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-powered-by"), null);
  function checkPolicy(res, html) {
    const policy = res.headers.get("content-security-policy") ?? "";
    const scripts = policy.split("; ").find(rule => rule.startsWith("script-src ")) ?? "";
    const nonce = scripts.match(/'nonce-([^']+)'/)?.[1];
    assert.ok(nonce && nonce.length >= 22);
    assert.match(scripts, /'strict-dynamic'/);
    assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval/);
    for (const rule of ["frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'",
      "connect-src 'self'", "form-action 'none'", "script-src-attr 'none'"]) {
      assert.ok(policy.split("; ").includes(rule), rule);
    }
    assert.equal(res.headers.get("cross-origin-opener-policy"), "same-origin");
    assert.match(res.headers.get("cache-control") ?? "", /no-store/);
    const tags = [...html.matchAll(/<script\b[^>]*>/g)];
    assert.ok(tags.length > 0);
    for (const [tag] of tags) assert.ok(tag.includes('nonce="' + nonce + '"'), "Script missing nonce");
    return nonce;
  }
  const html = await response.text();
  const nonce = checkPolicy(response, html);
  for (const markup of ['<html lang="en"', 'View projects', 'Download CV', 'Get in touch',
    'property="og:image" content="https://www.devdavidolmos.com/olmosos-preview.png"']) {
    assert.ok(html.includes(markup), `English HTML is missing ${markup}`);
  }

  const spanish = await fetch(base, { headers: { "Accept-Language": "es-MX" } });
  assert.equal(spanish.status, 200);
  const esHtml = await spanish.text();
  assert.notEqual(checkPolicy(spanish, esHtml), nonce, "Nonce reuse");
  assert.ok(esHtml.includes('<html lang="es"') && esHtml.includes("Ver proyectos") && esHtml.includes("Descargar CV"));

  for (const file of ["David_Antonio_Olmos_Ruiz_Resume_EN.pdf", "David_Antonio_Olmos_Ruiz_CV_ES.pdf"]) {
    const pdf = await fetch(`${base}/resumes/${file}`);
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get("content-type") ?? "", /application\/pdf/);
    assert.equal(Buffer.from(await pdf.arrayBuffer()).toString("ascii", 0, 5), "%PDF-");
  }
  const image = await fetch(`${base}/olmosos-preview.png`);
  assert.equal(image.status, 200);
  const png = Buffer.from(await image.arrayBuffer());
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  console.log("Smoke checks passed: bilingual home, security headers, PDFs and social image.");
} finally {
  server.kill();
  await closed;
}
