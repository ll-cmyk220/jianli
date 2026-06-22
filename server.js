const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { spawn } = require("child_process");

const root = __dirname;
const port = 4173;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

function readJson(req, limit = 12 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > limit) {
        reject(new Error("Request body is too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function pythonCandidates() {
  const candidates = [];
  if (process.env.PYTHON) candidates.push(process.env.PYTHON);
  if (process.env.USERPROFILE) {
    candidates.push(path.join(process.env.USERPROFILE, ".cache", "codex-runtimes", "codex-primary-runtime", "dependencies", "python", "python.exe"));
  }
  candidates.push("python");
  candidates.push("py");
  return candidates;
}

function findPython() {
  return pythonCandidates().find((candidate) => {
    if (candidate === "python" || candidate === "py") return true;
    return fs.existsSync(candidate);
  });
}

async function generateDocx(req, res) {
  try {
    const payload = await readJson(req);
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "resume-docx-"));
    const templatePath = path.join(tempDir, "template.docx");
    const dataPath = path.join(tempDir, "data.json");
    const outputPath = path.join(tempDir, "output.docx");

    if (payload.templateBase64) {
      fs.writeFileSync(templatePath, Buffer.from(payload.templateBase64, "base64"));
    } else {
      fs.copyFileSync(path.join(root, "简历-2026gpt.docx"), templatePath);
    }
    fs.writeFileSync(dataPath, JSON.stringify(payload.data || {}, null, 2), "utf8");

    const python = findPython();
    const script = path.join(root, "scripts", "generate_resume_docx.py");
    const child = spawn(python, [script, templatePath, dataPath, outputPath], {
      cwd: root,
      windowsHide: true
    });

    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: error.message }));
    });
    child.on("close", (code) => {
      if (code !== 0 || !fs.existsSync(outputPath)) {
        res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: stderr || "DOCX generation failed" }));
        return;
      }
      const docx = fs.readFileSync(outputPath);
      res.writeHead(200, {
        "Content-Type": types[".docx"],
        "Content-Disposition": "attachment; filename=\"resume-tailored.docx\"",
        "Content-Length": docx.length
      });
      res.end(docx);
    });
  } catch (error) {
    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ error: error.message }));
  }
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url.split("?")[0] === "/api/generate-docx") {
    generateDocx(req, res);
    return;
  }

  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  const safePath = path.normalize(urlPath === "/" ? "/index.html" : urlPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, safePath);

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Career site running at http://127.0.0.1:${port}`);
});
