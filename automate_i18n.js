import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const componentsDir = path.join(process.cwd(), 'components');
const i18nFile = path.join(process.cwd(), 'i18n.ts');

const PROMPT = `
You are an expert React developer. I need to internationalize a React component.
Find all hardcoded Spanish user-facing text (in JSX, titles, placeholders, alerts, toasts, etc.).
Wrap them in \`t('component_name.context', 'Spanish Text')\`.
Use semantic English keys. (e.g. \`t('profile.upgrade_btn', 'Mejorar a Codex Premium')\`).

Output MUST be a JSON object with two fields:
1. "code": The completely rewritten TypeScript React code (with useTranslation imported and initialized).
2. "translations": A JSON object mapping the generated keys (e.g. "profile.upgrade_btn") to their **English** translation.

Requirements for the rewritten code:
- Ensure \`import { useTranslation } from 'react-i18next';\` is present.
- Ensure \`const { t } = useTranslation();\` is called inside the component.
- DO NOT alter the logic, styling, or structure. Only wrap the strings.
- Leave existing \`t(...)\` calls intact.

Example Output format:
\`\`\`json
{
  "code": "import React from 'react';\\nimport { useTranslation } from 'react-i18next';... (rest of code)",
  "translations": {
     "profile.upgrade_btn": "Upgrade to Premium Codex"
  }
}
\`\`\`
Return ONLY the RAW JSON object. Do not include markdown formatting (\`\`\`json). Just the JSON string.
`;

async function processFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf-8');
  console.log(`Processing: ${path.basename(filePath)}`);
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [
            { role: 'user', parts: [
                { text: PROMPT },
                { text: `File: ${path.basename(filePath)}\n\n${code}` }
            ]}
        ],
        config: {
            temperature: 0.1,
            responseMimeType: "application/json"
        }
    });
    
    let result = response.text;
    const parsed = JSON.parse(result);
    if (parsed.code && parsed.translations) {
        fs.writeFileSync(filePath, parsed.code);
        return parsed.translations;
    }
  } catch (e) {
    console.error(`Failed on ${path.basename(filePath)}:`, e.message);
  }
  return {};
}

async function main() {
  const files = fs.readdirSync(componentsDir).filter(f => f.endsWith('.tsx'));
  let allEnTranslations = {};
  
  // Also process App.tsx
  files.push('../App.tsx');

  for (const file of files) {
    const fullPath = file.startsWith('../') ? path.join(process.cwd(), file.substring(3)) : path.join(componentsDir, file);
    const trans = await processFile(fullPath);
    Object.assign(allEnTranslations, trans);
  }
  
  console.log("Saving translation dictionary to translations.json");
  fs.writeFileSync('translations.json', JSON.stringify(allEnTranslations, null, 2));
}

main().catch(console.error);
