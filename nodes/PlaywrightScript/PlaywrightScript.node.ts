/// <reference lib="dom" />
import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { ApplicationError } from 'n8n-workflow';

import { runUserScript } from '../../helpers/sandbox';
// eslint-disable-next-line @n8n/community-nodes/no-restricted-imports
import { chromium, Page, Browser, BrowserContext } from 'playwright';

// Type definitions for better type safety
type JsonValue = string | number | boolean | null | JsonObject | JsonArray;
type JsonObject = { [key: string]: JsonValue };
type JsonArray = JsonValue[];

type ScriptInput = JsonValue | JsonValue[] | Record<string, unknown> | Record<string, unknown>[];

export class PlaywrightScript implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Playwright Script',
    name: 'playwrightScript',
    icon: 'file:playwright.svg',
    group: ['transform'],
    version: 1,
    description: 'Execute a JS script with Playwright and return JSON',
    defaults: {
      name: 'Playwright Script',
    },
    inputs: ['main'],
    outputs: ['main'],
    usableAsTool: true,
    properties: [
      {
        displayName: 'Script',
        name: 'userScript',
        type: 'string',
        typeOptions: { rows: 12 },
        default: `module.exports = async ({ page, input, params, helpers }) => {
  // Example: visit a page and extract titles
  await page.goto('https://example.org', { waitUntil: 'domcontentloaded' });
  const title = await page.title();
  
  // Return array for multiple items (recommended)
  return [{ title }];
  
  // Or return single object (will be converted to array)
  // return { title };
};`,
        description: 'Must export an async function that returns an array of objects (items) or a single object',
        noDataExpression: true,
      },
      {
        displayName: 'Headless',
        name: 'headless',
        type: 'boolean',
        default: true,
      },
      {
        displayName: 'Navigation Timeout (Milliseconds)',
        name: 'navTimeout',
        type: 'number',
        default: 30000,
      },
      {
        displayName: 'Extra Params (JSON)',
        name: 'extraParams',
        type: 'json',
        default: {},
        description: 'Optional JSON object accessible as "params" in the script',
      },
      {
        displayName: 'Per-Item Execution',
        name: 'perItem',
        type: 'boolean',
        default: false,
        description: 'Whether to execute the script for each input item; if false, once with all items',
      },
      {
        displayName: 'Chromium Executable Path',
        name: 'executablePath',
        type: 'string',
        default: '/usr/bin/chromium',
        description: 'Path to the Chromium/Chrome executable. Use system default or specify custom path.',
        placeholder: '/usr/bin/chromium',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const userScript = this.getNodeParameter('userScript', 0) as string;
    const headless = this.getNodeParameter('headless', 0) as boolean;
    const navTimeout = this.getNodeParameter('navTimeout', 0) as number;
    const extraParams = this.getNodeParameter('extraParams', 0) as JsonObject;
    const perItem = this.getNodeParameter('perItem', 0) as boolean;
    const executablePath = this.getNodeParameter('executablePath', 0) as string;

    let browser: Browser | undefined;
    let context: BrowserContext | undefined;
    let page: Page | undefined;

    try {
      const launchOptions: Record<string, unknown> = {
        headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu',
          '--disable-gpu-sandbox',
          '--disable-software-rasterizer',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
          '--disable-features=TranslateUI',
          '--disable-ipc-flooding-protection',
          '--disable-field-trial-config',
          '--disable-background-networking',
          '--disable-breakpad',
          '--disable-client-side-phishing-detection',
          '--disable-component-extensions-with-background-pages',
          '--disable-default-apps',
          '--disable-extensions',
          '--disable-hang-monitor',
          '--disable-popup-blocking',
          '--disable-prompt-on-repost',
          '--force-color-profile=srgb',
          '--metrics-recording-only',
          '--password-store=basic',
          '--use-mock-keychain',
          '--no-service-autorun',
          '--enable-automation',
          '--disable-web-security',
          '--allow-running-insecure-content',
          '--disable-features=VizDisplayCompositor',
          '--disable-blink-features=AutomationControlled'
        ]
      };

      // Only set executablePath if provided (not empty)
      if (executablePath && executablePath.trim() !== '') {
        launchOptions.executablePath = executablePath.trim();
      }

      browser = await chromium.launch(launchOptions);
      context = await browser.newContext();
      page = await context.newPage();
      page.setDefaultNavigationTimeout(navTimeout);

      const helpers = {
        // Safe helpers you want to expose to the user:
        waitFor: (selector: string) => page!.waitForSelector(selector),
        text: (selector: string) => page!.$eval(selector, el => (el as HTMLElement).textContent),
        attr: (selector: string, name: string) => page!.$eval(selector, (el, n) => (el as Element).getAttribute(n as string), name),
        evaluate: <T>(fn: (...args: unknown[]) => T, ...args: unknown[]) => page!.evaluate(fn, ...args),
        goto: (url: string, opt?: Parameters<Page['goto']>[1]) => page!.goto(url, opt),
        screenshot: (opt?: Parameters<Page['screenshot']>[0]) => page!.screenshot(opt),
        // add your fetch with this.helpers.httpRequest if you want:
      };

      const run = (input: ScriptInput) =>
        runUserScript(
          userScript,
          {
            // what the user's script will see:
            module: {},
            exports: {},
            console: {
              log: (...a: unknown[]) => this.logger.debug(`[PlaywrightScript] ${a.join(' ')}`),
              error: (...a: unknown[]) => this.logger.error(`[PlaywrightScript] ${a.join(' ')}`),
              warn:  (...a: unknown[]) => this.logger.warn(`[PlaywrightScript] ${a.join(' ')}`),
            },
          },
        )({ page, input, params: extraParams, helpers });

      let results: JsonObject[] = [];

      if (perItem) {
        for (let i = 0; i < items.length; i++) {
          const input = items[i].json;
          const out = await run(input);
          // Handle both array and single object returns
          if (Array.isArray(out)) {
            results.push(...out);
          } else if (typeof out === 'object' && out !== null) {
            results.push(out as JsonObject);
          } else {
            throw new ApplicationError('The script must return an array of objects or a single object');
          }
        }
      } else {
        const input = items.map((it) => it.json);
        const out = await run(input);
        // Handle both array and single object returns
        if (Array.isArray(out)) {
          results = out;
        } else if (typeof out === 'object' && out !== null) {
          results = [out as JsonObject];
        } else {
          throw new ApplicationError('The script must return an array of objects or a single object');
        }
      }

      // n8n expects items: [{ json: {...} }]
      const returnItems = results.map((r) => ({ json: r })) as INodeExecutionData[];
      return [returnItems];
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      throw new ApplicationError(`[PlaywrightScript] ${errorMessage}`);
    } finally {
      try { await page?.close(); } catch { /* ignore cleanup errors */ }
      try { await context?.close(); } catch { /* ignore cleanup errors */ }
      try { await browser?.close(); } catch { /* ignore cleanup errors */ }
    }
  }
}
