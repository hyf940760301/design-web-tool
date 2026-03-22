import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import JSZip from 'jszip';
import { AI_CONFIG } from '../../config/ai.config';
import { ExportRequest } from '../../types';
import { winstonLogger } from '../../common/utils/logger';

type ProgressCallback = (step: string, progress: number) => void;

interface PageData {
  name: string;
  route: string;
  modules: ModuleData[];
}

interface ModuleData {
  id: string;
  code: string;
  order: number;
}

interface ExportResult {
  zipBuffer: Buffer;
  fileName: string;
}

@Injectable()
export class CodeBuilderService {
  private readonly genAI: GoogleGenerativeAI;

  constructor() {
    this.genAI = new GoogleGenerativeAI(AI_CONFIG.gemini.apiKey);
  }

  async buildExport(
    request: ExportRequest,
    onProgress: ProgressCallback,
    traceId: string,
  ): Promise<ExportResult> {
    try {
      onProgress('Preparing project data', 10);

      const pages = this.extractPages(request.projectData);
      const projectName =
        (request.projectData.name as string) || 'pensieve-export';

      onProgress('Converting React components to HTML', 30);

      const convertedPages = await this.convertAllPages(
        pages,
        request.exportType,
        traceId,
      );

      onProgress('Building CSS styles', 60);

      const zip = new JSZip();
      const rootFolder = zip.folder(projectName);

      if (!rootFolder) {
        throw new Error('Failed to create ZIP folder');
      }

      rootFolder.file('index.html', this.buildIndexHtml(convertedPages, projectName));
      rootFolder.file('styles.css', this.buildGlobalStyles());
      rootFolder.file('script.js', this.buildGlobalScript(convertedPages));

      const pagesFolder = rootFolder.folder('pages');
      if (pagesFolder) {
        for (const page of convertedPages) {
          pagesFolder.file(
            `${page.route.replace(/\//g, '_') || 'index'}.html`,
            page.html,
          );
        }
      }

      onProgress('Packaging ZIP archive', 80);

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      onProgress('Export complete', 100);

      winstonLogger.info(`Code export completed for task ${request.taskId}`, {
        traceId,
      });

      return {
        zipBuffer,
        fileName: `${projectName}.zip`,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      winstonLogger.error(`Code export failed: ${message}`, { traceId });
      throw error;
    }
  }

  private extractPages(projectData: Record<string, unknown>): PageData[] {
    const pages = projectData.pages as PageData[] | undefined;
    if (!pages || !Array.isArray(pages)) return [];

    return pages.map((page) => ({
      name: page.name || 'Untitled',
      route: page.route || '/',
      modules: Array.isArray(page.modules)
        ? page.modules
            .map((m: ModuleData) => ({
              id: m.id || '',
              code: m.code || '',
              order: m.order || 0,
            }))
            .sort((a: ModuleData, b: ModuleData) => a.order - b.order)
        : [],
    }));
  }

  private async convertAllPages(
    pages: PageData[],
    exportType: string,
    traceId: string,
  ): Promise<Array<{ name: string; route: string; html: string }>> {
    const results: Array<{ name: string; route: string; html: string }> = [];

    for (const page of pages) {
      const moduleHtmlParts: string[] = [];

      for (const mod of page.modules) {
        if (!mod.code.trim()) continue;

        try {
          const html = await this.convertReactToHtml(mod.code, exportType, traceId);
          moduleHtmlParts.push(html);
        } catch (error) {
          winstonLogger.warn(
            `Failed to convert module ${mod.id}, using fallback`,
            { traceId },
          );
          moduleHtmlParts.push(
            `<!-- Module ${mod.id} conversion failed -->\n<div class="module-error">Module could not be converted</div>`,
          );
          void error;
        }
      }

      const pageHtml = this.buildPageHtml(page.name, moduleHtmlParts.join('\n\n'));
      results.push({ name: page.name, route: page.route, html: pageHtml });
    }

    return results;
  }

  private async convertReactToHtml(
    reactCode: string,
    exportType: string,
    traceId: string,
  ): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: AI_CONFIG.gemini.model,
        generationConfig: {
          maxOutputTokens: 32768,
          temperature: 0.3,
        },
      });

      const shopifyNote =
        exportType === 'shopify'
          ? '\n- Structure as a Shopify 2.0 Section with proper schema tags'
          : '';

      const prompt = `Convert the following React + Tailwind CSS component to plain HTML + CSS + vanilla JavaScript.

Rules:
- Convert all Tailwind classes to equivalent inline CSS or a <style> block
- Convert React event handlers to vanilla JS event listeners
- Replace React state with vanilla JS variables and DOM manipulation
- Preserve ALL responsive breakpoints using CSS media queries
- Output ONLY the HTML code, no explanations
- Include a <style> block for all styles
- Include a <script> block for all interactivity${shopifyNote}

React Component:
\`\`\`tsx
${reactCode}
\`\`\`

Output only the converted HTML:`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();

      const htmlMatch = text.match(/```html?\s*\n([\s\S]*?)```/);
      return htmlMatch ? htmlMatch[1].trim() : text.trim();
    } catch (error) {
      winstonLogger.error('React to HTML conversion failed', { traceId });
      throw error;
    }
  }

  private buildPageHtml(title: string, bodyContent: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.escapeHtml(title)}</title>
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
${bodyContent}
  <script src="../script.js"></script>
</body>
</html>`;
  }

  private buildIndexHtml(
    pages: Array<{ name: string; route: string; html: string }>,
    projectName: string,
  ): string {
    if (pages.length === 1) {
      return pages[0].html.replace(
        '<link rel="stylesheet" href="../styles.css">',
        '<link rel="stylesheet" href="styles.css">',
      ).replace(
        '<script src="../script.js"></script>',
        '<script src="script.js"></script>',
      );
    }

    const nav = pages
      .map(
        (p) =>
          `    <a href="pages/${p.route.replace(/\//g, '_') || 'index'}.html">${this.escapeHtml(p.name)}</a>`,
      )
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${this.escapeHtml(projectName)}</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <nav class="site-nav">
${nav}
  </nav>
  <main>
    <h1>Welcome to ${this.escapeHtml(projectName)}</h1>
    <p>Select a page from the navigation above.</p>
  </main>
  <script src="script.js"></script>
</body>
</html>`;
  }

  private buildGlobalStyles(): string {
    return `/* Pensieve - Generated Styles */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.5;
  color: #333;
}

img {
  max-width: 100%;
  height: auto;
}

.site-nav {
  display: flex;
  gap: 1rem;
  padding: 1rem 2rem;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.site-nav a {
  color: #495057;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.site-nav a:hover {
  background-color: #e9ecef;
}

.module-error {
  padding: 2rem;
  text-align: center;
  color: #dc3545;
  background: #fff5f5;
  border: 1px dashed #dc3545;
  border-radius: 8px;
  margin: 1rem;
}
`;
  }

  private buildGlobalScript(
    pages: Array<{ name: string; route: string }>,
  ): string {
    void pages;
    return `// Pensieve - Generated Script
document.addEventListener('DOMContentLoaded', function() {
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
`;
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
