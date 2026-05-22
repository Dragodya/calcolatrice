import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import { tmpdir } from "os";

const root = dirname(fileURLToPath(import.meta.url));
const zipPath = join(tmpdir(), "calcolatrice-deploy.zip");

try {
  execSync(
    `powershell -NoProfile -Command "Compress-Archive -Path '${join(root, "index.html")}','${join(root, "styles.css")}','${join(root, "app.js")}' -DestinationPath '${zipPath}' -Force"`,
    { stdio: "inherit" }
  );
} catch {
  console.error("Impossibile creare lo ZIP");
  process.exit(1);
}

const zip = readFileSync(zipPath);
const form = new FormData();
form.append("file", new Blob([zip], { type: "application/zip" }), "calcolatrice.zip");

const response = await fetch("https://pagedrop.dev/api/v1/sites", {
  method: "POST",
  body: form,
});

const json = await response.json();
if (!response.ok) {
  console.error("Deploy fallito:", json);
  process.exit(1);
}

const { data } = json;
console.log("Pubblicato:", data.url);

writeFileSync(
  join(root, "deploy.json"),
  JSON.stringify(
    {
      url: data.url,
      siteId: data.siteId,
      deleteToken: data.deleteToken,
      deployedAt: new Date().toISOString(),
    },
    null,
    2
  )
);

console.log("Salvato deploy.json");
