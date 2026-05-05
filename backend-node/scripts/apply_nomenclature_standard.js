const fs = require('fs');
const path = require('path');

const MAPPING = [
    // Elements
    [/\bHydro\b/g, 'Hydrogen'],
    [/\bHidro\b/g, 'Hydrogen'],
    [/\bHiđro\b/g, 'Hydrogen'],
    [/\bOxy\b/g, 'Oxygen'],
    [/\bOxi\b/g, 'Oxygen'],
    [/\bNitơ\b/g, 'Nitrogen'],
    [/\bCacbon\b/g, 'Carbon'],
    [/\bNatri\b/g, 'Sodium'],
    [/\bKali\b/g, 'Potassium'],
    [/\bCanxi\b/g, 'Calcium'],
    [/\bBari\b/g, 'Barium'],
    [/\bMagie\b/g, 'Magnesium'],
    [/\bNhôm\b/g, 'Aluminium'],
    [/\bKẽm\b/g, 'Zinc'],
    [/\bSắt\b/g, 'Iron'],
    [/\bĐồng\b/g, 'Copper'],
    [/\bBạc\b/g, 'Silver'],
    [/\bVàng\b/g, 'Gold'],
    [/\bLưu huỳnh\b/g, 'Sulfur'],
    [/\bClo\b/g, 'Chlorine'],
    [/\bBrôm\b/g, 'Bromine'],
    [/\bIốt\b/g, 'Iodine'],
    [/\bPhốt pho\b/g, 'Phosphorus'],
    [/\bThủy ngân\b/g, 'Mercury'],
    [/\bChì\b/g, 'Lead'],

    // Compounds / Functional Groups
    [/\bAxit\b/g, 'Acid'],
    [/\baxit\b/g, 'acid'],
    [/\bOxit\b/g, 'Oxide'],
    [/\boxit\b/g, 'oxide'],
    [/\bHiđroxit\b/g, 'Hydroxide'],
    [/\bhidroxit\b/g, 'hydroxide'],
    [/\bSunfat\b/g, 'Sulfate'],
    [/\bsunfat\b/g, 'sulfate'],
    [/\bNitrat\b/g, 'Nitrate'],
    [/\bnitrat\b/g, 'nitrate'],
    [/\bClorua\b/g, 'Chloride'],
    [/\bclorua\b/g, 'chloride'],
    [/\bCacbonat\b/g, 'Carbonate'],
    [/\bcacbonat\b/g, 'carbonate'],
    [/\bSunfuric\b/g, 'Sulfuric'],
    [/\bsunfuric\b/g, 'sulfuric'],
    [/\bClohidric\b/g, 'Hydrochloric'],
    [/\bclohidric\b/g, 'hydrochloric'],
    [/\bPhotphoric\b/g, 'Phosphoric'],
    [/\bphotphoric\b/g, 'phosphoric'],
    [/\bAxetic\b/g, 'Acetic'],
    [/\baxetic\b/g, 'acetic'],

    // Organic
    [/\bRượu\b/g, 'Alcohol'],
    [/\brượu\b/g, 'alcohol'],
    [/\bEte\b/g, 'Ether'],
    [/\bete\b/g, 'ether'],
    [/\bEste\b/g, 'Ester'],
    [/\beste\b/g, 'ester'],
    [/\bAmin\b/g, 'Amine'],
    [/\bamin\b/g, 'amine'],
    [/\bAnkan\b/g, 'Alkane'],
    [/\bankan\b/g, 'alkane'],
    [/\bAnken\b/g, 'Alkene'],
    [/\banken\b/g, 'alkene'],
    [/\bAnkin\b/g, 'Alkyne'],
    [/\bankin\b/g, 'alkyne'],
    [/\bGlucozơ\b/g, 'Glucose'],
    [/\bSaccarozơ\b/g, 'Sucrose'],
    [/\bXenlulozơ\b/g, 'Cellulose'],
    [/\bEtanol\b/g, 'Ethanol'],
    [/\bMetan\b/g, 'Methane']
];

const processFile = (filePath) => {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        MAPPING.forEach(([regex, replacement]) => {
            content = content.replace(regex, replacement);
        });

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`✅ Updated: ${path.relative(process.cwd(), filePath)}`);
        }
    } catch (e) {
        console.error(`❌ Error in ${filePath}: ${e.message}`);
    }
};

const TARGET_FILES = [
    'src/data/moleculeLibrary.js',
    'src/data/reactionLibrary.js',
    'src/controllers/aiController.js',
    'scripts/seed_questions.js',
    '../frontend/app/chemlab/exam/mock-data.ts',
    '../frontend/app/chemlab/explore/page.tsx',
    '../frontend/app/chemlab/simulation/page.tsx'
];

console.log("🚀 Standardizing Chemistry Nomenclature (GDPT 2018)...");
TARGET_FILES.forEach(file => {
    const fullPath = path.resolve(__dirname, '..', file);
    if (fs.existsSync(fullPath)) {
        processFile(fullPath);
    } else {
        console.warn(`⚠️ File not found: ${file}`);
    }
});
console.log("🎉 Standardization complete!");
