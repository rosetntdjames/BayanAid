const fs = require('fs');
const path = require('path');

const typesPath = path.join(__dirname, 'types', 'index.ts');
let typesContent = fs.readFileSync(typesPath, 'utf8');

if (!typesContent.includes('IconProps')) {
  typesContent += `\nexport interface IconProps {\n  size?: number;\n  color?: string;\n  strokeWidth?: number;\n}\n`;
  fs.writeFileSync(typesPath, typesContent);
}

function processDirectory(directory) {
  const files = fs.readdirSync(directory);
  for (const file of files) {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Remove inline IconProps
      content = content.replace(/interface IconProps \{ size\?: number; color\?: string; strokeWidth\?: number; \}\r?\n\r?\n?/g, '');
      
      // Add import if not exists
      if (!content.includes('import { IconProps }')) {
        content = content.replace(/import React from 'react';\r?\n/, "import React from 'react';\nimport { IconProps } from '@/types';\n");
      }

      // Remove default color hexes: color = '#...'
      content = content.replace(/(color)\s*=\s*'#[0-9A-Fa-f]{3,6}'/g, '$1');

      fs.writeFileSync(fullPath, content);
    }
  }
}

processDirectory(path.join(__dirname, 'components', 'icons'));
console.log('Icons fixed successfully.');
