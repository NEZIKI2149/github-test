// Build the trusted DB grading catalog from the lesson sources included in the published courses.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {createHash} = require("node:crypto");

const folder = path.resolve(__dirname, "../written");

function materialText(material) {
  const sections = [material.title];
  if (material.text) sections.push(material.text);
  if (material.rows) {
    // JSON rows preserve empty cells, column boundaries and punctuation in the original values.
    sections.push(JSON.stringify({columns: material.headers, rows: material.rows}));
  }
  if (material.code) sections.push(material.code);
  return sections.join("\n");
}

function gradingCase(c, version) {
  const caseText = [c.field, c.title, c.lead, ...c.materials.map(materialText)].join("\n\n");
  const questions = c.questions.map(({title, prompt, model, criteria, why, limit}) => {
    if (!prompt || !model || !why || !criteria?.length) throw Error("Incomplete grading rubric in " + c.id);
    const question = {title, prompt, model, criteria, why};
    if (limit !== undefined) question.limit = limit;
    return question;
  });
  return {version, caseText, questions};
}

function buildCatalog() {
  const catalog = Object.create(null);
  for (const part of [1, 2]) {
    const html = fs.readFileSync(path.join(folder, "b" + part + ".html"), "utf8");
    const scripts = [...html.matchAll(/<script defer src="((?:b[12]|exam)-[\w-]+\.js)\?v=([0-9a-f]+)"/g)];
    if (!scripts.length) throw Error("No published materials for B-" + part);
    for (const [, file, pageVersion] of scripts) {
      const source = fs.readFileSync(path.join(folder, file),"utf8").replace(/\r\n/g,"\n");
      const version = createHash("sha256").update(source).digest("hex").slice(0, 10);
      if (version !== pageVersion) throw Error("Rebuild the written course pages before grading: " + file);
      vm.runInNewContext(source, {registerWritten(c) {
        if (!c.id.startsWith("B" + part + "-") && !c.id.startsWith("EX" + part + "-")) {
          throw Error("Unexpected subject in " + file + ": " + c.id);
        }
        if (Object.hasOwn(catalog, c.id)) throw Error("Duplicate grading case " + c.id);
        catalog[c.id] = gradingCase(c, version);
      }}, {filename: file, timeout: 1000});
    }
  }
  return catalog;
}

if (require.main === module) {
  const output = process.argv[2];
  if (!output || process.argv.length !== 3) throw Error("Usage: node build-grading-catalog.cjs <output.json>");
  const catalog = buildCatalog();
  fs.writeFileSync(output, JSON.stringify(catalog) + "\n", "utf8");
  const lessons = Object.values(catalog);
  const count = lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0);
  console.log("DB grading catalog: " + lessons.length + " cases, " + count + " questions");
}

module.exports = {buildCatalog, gradingCase};
