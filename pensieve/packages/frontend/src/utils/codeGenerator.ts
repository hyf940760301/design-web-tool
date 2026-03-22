import type { Project, Page, PageModule } from '@/types';

function wrapModuleAsHTML(module: PageModule): string {
  const code = module.code.trim();

  const isJSXComponent = /^(function|const|export)\s/.test(code) || code.includes('return (');

  if (isJSXComponent) {
    const htmlContent = extractJSXContent(code);
    return `<!-- Module: ${module.name} -->\n<section class="module" id="module-${module.id}">\n${htmlContent}\n</section>`;
  }

  return `<!-- Module: ${module.name} -->\n<section class="module" id="module-${module.id}">\n${code}\n</section>`;
}

function extractJSXContent(code: string): string {
  const returnMatch = code.match(/return\s*\(\s*([\s\S]*?)\s*\)\s*;?\s*\}$/);
  if (returnMatch) {
    return convertJSXToHTML(returnMatch[1]);
  }

  const arrowReturnMatch = code.match(/=>\s*\(\s*([\s\S]*?)\s*\)\s*;?\s*$/);
  if (arrowReturnMatch) {
    return convertJSXToHTML(arrowReturnMatch[1]);
  }

  return convertJSXToHTML(code);
}

function convertJSXToHTML(jsx: string): string {
  let html = jsx;

  html = html.replace(/className=/g, 'class=');
  html = html.replace(/htmlFor=/g, 'for=');
  html = html.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  html = html.replace(/\{`([^`]*)`\}/g, '$1');
  html = html.replace(/\{"([^"]*)"\}/g, '$1');
  html = html.replace(/\{'([^']*)'\}/g, '$1');
  html = html.replace(/onClick=\{[^}]*\}/g, '');
  html = html.replace(/onChange=\{[^}]*\}/g, '');
  html = html.replace(/onSubmit=\{[^}]*\}/g, '');
  html = html.replace(/on\w+=\{[^}]*\}/g, '');
  html = html.replace(/\{[^}]*\}/g, '');

  return html.trim();
}

function extractTailwindCSS(): string {
  return `<link href="https://cdn.jsdelivr.net/npm/tailwindcss@3/dist/tailwind.min.css" rel="stylesheet">`;
}

function generatePageHTML(page: Page, project: Project): string {
  const sortedModules = [...page.modules].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const moduleHTML = sortedModules
    .filter((m) => m.visible)
    .map(wrapModuleAsHTML)
    .join('\n\n');

  const gs = project.globalStyles;
  const primaryColor = gs?.primaryColor ?? '#B7947F';
  const fontFamily = gs?.fontFamily ?? 'Inter';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${page.name} - ${project.name}</title>
  ${extractTailwindCSS()}
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --primary-color: ${primaryColor};
      --font-family: ${fontFamily}, system-ui, sans-serif;
    }
    body {
      font-family: var(--font-family);
      margin: 0;
      padding: 0;
      color: #3D3630;
      background: #FFFBF7;
    }
    .module {
      width: 100%;
    }
    img {
      max-width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
${moduleHTML}
</body>
</html>`;
}

export function generateProjectHTML(project: Project): Record<string, string> {
  const files: Record<string, string> = {};

  for (const page of project.pages) {
    const fileName =
      page.route === '/'
        ? 'index.html'
        : `${page.route.replace(/^\//, '').replace(/\//g, '-')}.html`;

    files[fileName] = generatePageHTML(page, project);
  }

  return files;
}

export function generateSinglePageHTML(page: Page, project: Project): string {
  return generatePageHTML(page, project);
}
