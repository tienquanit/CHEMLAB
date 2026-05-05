const fs = require('fs');
const path = require('path');

const applyReplacements = (content) => {
    let result = content;
    const rules = [
        [/Oxi/g, 'Oxygen'],
        [/Khí Oxy/g, 'Oxygen'],
        [/Nitơ/g, 'Nitrogen'],
        [/Khí Nitơ/g, 'Nitrogen'],
        [/Hidro/g, 'Hydrogen'],
        [/Khí Hidro/g, 'Hydrogen'],
        [/Cacbon đioxit/g, 'Carbon dioxide'],
        [/Natri/g, 'Sodium'],
        [/Kali/g, 'Potassium'],
        [/Canxi/g, 'Calcium'],
        [/Bari/g, 'Barium'],
        [/Đồng/g, 'Copper'],
        [/Sắt/g, 'Iron'],
        [/Bạc/g, 'Silver'],
        [/Magie/g, 'Magnesium'],
        [/Axit/g, 'Acid'],
        [/axit/g, 'acid'],
        [/sunfuric/g, 'sulfuric'],
        [/clohidric/g, 'hydrochloric'],
        [/axetic/g, 'acetic'],
        [/photphoric/g, 'phosphoric'],
        [/nitric/g, 'nitric'],
        [/hidroxit/g, 'hydroxide'],
        [/clorua/g, 'chloride'],
        [/sunfat/g, 'sulfate'],
        [/nitrat/g, 'nitrate'],
        [/cacbonat/g, 'carbonate'],
        [/Glucozơ/g, 'Glucose'],
        [/Etanol/g, 'Ethanol'],
        [/Metan/g, 'Methane'],
        [/Amoniac/g, 'Ammonia']
    ];

    rules.forEach(([regex, replacement]) => {
        result = result.replace(regex, replacement);
    });
    return result;
};

const processFile = (filePath) => {
    try {
        const absolutePath = path.resolve(__dirname, '..', '..', 'frontend', filePath);
        if (fs.existsSync(absolutePath)) {
            const data = fs.readFileSync(absolutePath, 'utf8');
            const updatedData = applyReplacements(data);
            fs.writeFileSync(absolutePath, updatedData, 'utf8');
            console.log(`Updated nomenclature in ${filePath}`);
        }
    } catch (e) {
        console.log(`Error processing ${filePath}: ${e.message}`);
    }
};

processFile('app/chemlab/periodic-test/page.tsx');
processFile('app/chemlab/_components/QuizBuilder.tsx');
processFile('app/chemlab/exam/mock-data.ts');
