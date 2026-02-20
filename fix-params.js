const fs = require('fs');
let content = fs.readFileSync('src/app/api/automation/production/route.ts', 'utf8');

// The issue: in template literals, ${paramIndex} is being interpreted as JS interpolation
// We need it to produce $1, $2 etc in the SQL string
// So the source code should have $${paramIndex} which produces $1 at runtime

// Fix conditions - these are inside backtick template literals
content = content.replace(/ap\.status = \$\{paramIndex\}/g, 'ap.status = $$' + '{paramIndex}');
content = content.replace(/ap\.code ILIKE \$\{paramIndex\}/g, 'ap.code ILIKE $$' + '{paramIndex}');
content = content.replace(/ap\."batchNumber" ILIKE \$\{paramIndex\}/g, 'ap."batchNumber" ILIKE $$' + '{paramIndex}');
content = content.replace(/ap\.notes ILIKE \$\{paramIndex\}/g, 'ap.notes ILIKE $$' + '{paramIndex}');
content = content.replace(/LIMIT \$\{paramIndex\} OFFSET \$\{paramIndex \+ 1\}/g, 'LIMIT $$' + '{paramIndex} OFFSET $$' + '{paramIndex + 1}');

fs.writeFileSync('src/app/api/automation/production/route.ts', content);
console.log('Done');
