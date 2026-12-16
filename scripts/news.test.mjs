import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";

test("Bare publiserte nyheter får lenker og egne sider", (t) => {
  const project = resolve(import.meta.dirname, "..");
  mkdirSync(join(project, ".astro"), { recursive: true });
  const root = mkdtempSync(join(project, ".astro/news-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const file of ["astro.config.mjs", "package.json", "tsconfig.json", "src"]) {
    cpSync(join(project, file), join(root, file), {
      recursive: true,
      filter: (path) => path !== join(project, "src/content/news"),
    });
  }

  const news = join(root, "src/content/news");
  mkdirSync(news);
  function article(id, day, draft = "") {
    writeFileSync(
      join(news, id + ".md"),
      `---\ntitle: ${id}\ndate: 2026-01-0${day}\n${draft}\n---\n`,
    );
  }
  article("test-utkast", 5, "draft: true");
  article("test-publisert", 4, "draft: false");
  article("test-uten-felt", 3);
  article("test-tredje", 2);
  article("test-eldst", 1);

  execFileSync("npm", ["run", "build"], {
    cwd: root,
    // Gi arrangementsidene en tom liste uten nettverkskall.
    env: { ...process.env, PUBLIC_API_BASE_URL: "data:application/json,[]#" },
  });

  const output = (file) => readFileSync(join(root, "dist", file), "utf8");
  const home = output("index.html");
  const latest = ["test-publisert", "test-uten-felt", "test-tredje"];
  assert.deepEqual(
    [...home.matchAll(/href="\/nyheter\/(test-[\w-]+)"/g)].map((m) => m[1]),
    latest,
  );
  for (const file of ["nyheter/index.html", "rss.xml", "sitemap-0.xml"]) {
    const page = output(file);
    assert.doesNotMatch(page, /test-utkast/, file);
    for (const id of [...latest, "test-eldst"]) {
      assert.ok(page.includes("/nyheter/" + id), file + " mangler " + id);
    }
  }
  assert.ok(!existsSync(join(root, "dist/nyheter/test-utkast")));
  for (const id of [...latest, "test-eldst"]) {
    assert.ok(output(`nyheter/${id}/index.html`).includes(id));
  }
});
