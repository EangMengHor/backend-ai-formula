import fs from "fs";
import path from "path";

// input and output folder
const inputDir = "./test/1040s";
const outputDir = "./test/grouped_1040s";

// regex to capture name before year
const regex = /^(.*?)(?:\s*[-]?\s*)\d{4}\.pdf$/;

// ensure output dir exists
if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
}

// read all files
const files = fs.readdirSync(inputDir);

// group by name prefix
const grouped = {};

files.forEach(file => {
    if (file.endsWith(".pdf")) {
        const match = file.match(regex);
        if (match) {
            const name = match[1].trim();
            if (!grouped[name]) {
                grouped[name] = [];
            }
            grouped[name].push(file);
        }
    }
});

// create folders and copy files
Object.entries(grouped).forEach(([name, fileList]) => {
    const personFolder = path.join(outputDir, name.replace(/[^\w\s,-]/g, ""));
    if (!fs.existsSync(personFolder)) {
        fs.mkdirSync(personFolder, { recursive: true });
    }

    fileList.forEach(file => {
        const src = path.join(inputDir, file);
        const dest = path.join(personFolder, file);
        fs.copyFileSync(src, dest); // change to fs.renameSync if you want to move instead
    });
});

console.log("Files grouped into:", outputDir);
