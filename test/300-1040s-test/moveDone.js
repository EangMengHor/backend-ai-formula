import fs from "fs";
import path from "path";
const __dirname = path.resolve();
const sourceDir = path.resolve(__dirname, "./test/grouped_1040s");
const destDir = path.resolve(__dirname, "./test/done");

if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

// Names list
const namesToMove = [
  "Adams, Demel",
  "Adams, Kenley",
  "Allen, Mario",
  "Almonte Ezequiel",
  "Alexander, Nadia",
  "Arnold, Orrin",
  "Arnold, Sandria",
  "Bailey, Devoris",
  "Barbee, Domonique",
  "Barone, Tiffany",
  "Barnes, Shareca",
  "Bellamy, Quanisha",
  "Bellflower, Kristan",
  "Bernard, Maya",
  "bisnathsingh, Avinash",
  "Blackmon, Jarvis",
  "Blakely, Kadijah",
  "Bradbury, Latisha",
  "Brock, Martio",
  "Brock, Martino",
  "Britton, Erica",
  "Brooks, Tauren",
  "Brown, Briana",
  "Brown, Russell",
  "Carwell, Jaquitta",
  "Clemente, Melinda",
  "Cole, Bryan",
  "Coleman, Tangela",
  "Colston, Garrynesha",
  "Conow, Lovia",
  "Council, Shalonda",
  "Crosby, Michael",
  "Cribb, Learea",
  "Cummings, Enid",
  "Daniels, Laroza",
  "Daniels, Latisha",
  "Daniels, Latosha",
  "Daniels, Malissa",
  "Daniels, Marissa",
  "Davis, Briana",
  "Davis, Jeremiah",
  "Davis, Yvonne",
  "Dawson, Jennifer",
  "De Jesus, Kisany",
  "Delph, David",
  "Dixon, Lawrencia",
  "Elloie, Keisha",
  "Emile, Ieshia",
  "Farano, Jordon",
  "Faulk, Antoinette",
  "Fleming, Kamareya",
  "Fleurant, Ostant",
  "Fleitas, Maryann",
  "Fluitt, Jaquez",
  "Forbes, Lynette",
  "Fuller, Korey",
  "Gomez, Ashley",
  "Head, Lacresha",
  "Levell, Birana",
  "Long, Zeana",
  "Lunn, Quinton",
  "Mckinney, Falencia",
  "Morrow, Kristina",
  "Nolton, Christopher",
  "Peeples, Demon",
  "Pitts, James",
  "Richardson, Henry",
  "Rivas, Grizelda",
  "Rodriguez, Carelys",
  "Rodriguez, Natasha",
  "Sanders, Sergio",
  "Stanley, Ashley",
  "Sykes, Carnell",
  "Tindall, Ashlee",
  "Toro, Nathan",
  "Wilson, Wilner"
]


// Normalize function
function normalize(str) {
    return str.trim().toLowerCase();
}

// Get all existing folders
const existingFolders = fs.readdirSync(sourceDir);

for (const name of namesToMove) {
    const target = existingFolders.find(
        f => normalize(f) === normalize(name)
    );

    if (target) {
        const srcPath = path.join(sourceDir, target);
        const destPath = path.join(destDir, target);

        if (fs.existsSync(srcPath)) {
            fs.renameSync(srcPath, destPath);
            console.log(`Moved: ${target}`);
        }
    } else {
        console.warn(`Not found (skipped): ${name}`);
    }
}
