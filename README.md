# n8n-nodes-playwright-full

This is an n8n community node that allows you to execute Playwright scripts for web scraping, automation, and browser testing directly within your n8n workflows.

Playwright is a powerful Node.js library for browser automation that provides reliable end-to-end testing for modern web apps. This node brings Playwright's capabilities to n8n, enabling you to:

- Scrape dynamic websites that require JavaScript execution
- Automate web interactions (clicking, form filling, navigation)
- Take screenshots and generate PDFs
- Extract data from complex web applications
- Perform browser testing as part of your workflows

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Table of Contents

- [Installation](#installation)
- [Operations](#operations)
- [Configuration](#configuration)
- [Compatibility](#compatibility)
- [Usage](#usage)
- [Examples](#examples)
- [Resources](#resources)
- [Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

1. Install via npm:
   ```bash
   npm install n8n-nodes-playwright-full
   ```

2. For n8n cloud, install via the community nodes section in your n8n instance.

## Operations

The **Playwright Script** node supports the following operations:

- **Execute Script**: Run custom JavaScript code with Playwright browser automation capabilities
- **Headless/Headed Mode**: Choose between headless (background) or headed (visible browser) execution
- **Per-Item Processing**: Execute scripts for each input item individually or process all items at once
- **Custom Browser Path**: Specify custom Chromium/Chrome executable path for containerized environments
- **Configurable Timeouts**: Set navigation timeouts for page loading operations

## Configuration

### Parameters

- **Script**: JavaScript code to execute. Must export an async function that returns data
- **Headless**: Run browser in headless mode (default: true)
- **Navigation Timeout**: Maximum time to wait for page navigation (default: 30000ms)
- **Extra Parameters**: Optional JSON object accessible as "params" in your script
- **Per Item**: Execute script for each input item separately (default: false)
- **Chromium Executable Path**: Path to browser executable (default: /usr/bin/chromium)

### Script Environment

Your script has access to:
- `page`: Playwright Page object for browser interactions
- `browser`: Playwright Browser object
- `context`: Playwright BrowserContext object
- `items`: Input data from previous nodes
- `params`: Extra parameters object
- `helpers`: Utility functions for common operations

### Helper Functions

- `waitFor(selector)`: Wait for element to appear
- `text(selector)`: Extract text content from element
- `attr(selector, name)`: Get element attribute value
- `evaluate(fn, ...args)`: Execute function in browser context
- `goto(url, options)`: Navigate to URL
- `screenshot(options)`: Take page screenshot

## Compatibility

- **Minimum n8n version**: 1.0.0
- **Tested with**: n8n 1.17.0+
- **Node.js**: 18.0.0+
- **Playwright**: 1.56.1+

### Docker Compatibility

This node is optimized for containerized environments including:
- n8n Docker images
- Alpine Linux containers
- Headless server environments

## Usage

### Basic Script Structure

```javascript
module.exports = async ({ page, input, params, helpers }) => {
  // Example: visit a page and extract titles
  await page.goto('https://example.org', { waitUntil: 'domcontentloaded' });
  const title = await page.title();

  // Return array for multiple items (recommended)
  return [{ title }];

  // Or return single object (will be converted to array)
  // return { title };
};
```

### Processing Input Items

```javascript
module.exports = async function({ page, items, params, helpers }) {
  const results = [];

  for (const item of items) {
    await helpers.goto(item.json.url);
    await helpers.waitFor('title');

    const pageTitle = await helpers.text('title');
    results.push({
      originalUrl: item.json.url,
      title: pageTitle,
      timestamp: new Date().toISOString()
    });
  }

  return results;
};
```

### Using Screenshots

```javascript
module.exports = async function({ page, items, params, helpers }) {
  await helpers.goto('https://example.com');

  // Take screenshot as buffer
  const screenshot = await helpers.screenshot({
    type: 'png',
    fullPage: true
  });

  return {
    screenshot: screenshot.toString('base64'),
    url: page.url()
  };
};
```

## Examples

### Web Scraping Example

```javascript
module.exports = async function({ page, items, params, helpers }) {
  await helpers.goto('https://news.ycombinator.com');

  // Wait for stories to load
  await helpers.waitFor('.titleline');

  // Extract all story titles and links
  const stories = await page.evaluate(() => {
    const storyElements = document.querySelectorAll('.titleline > a');
    return Array.from(storyElements).map(el => ({
      title: el.textContent,
      url: el.href
    }));
  });

  return stories.slice(0, 10); // Return top 10 stories
};
```

### Form Automation Example

```javascript
module.exports = async function({ page, items, params, helpers }) {
  await helpers.goto('https://example.com/contact');

  // Fill out contact form
  await page.fill('input[name="name"]', params.name);
  await page.fill('input[name="email"]', params.email);
  await page.fill('textarea[name="message"]', params.message);

  // Submit form
  await page.click('button[type="submit"]');

  // Wait for success message
  await helpers.waitFor('.success-message');

  const successText = await helpers.text('.success-message');

  return {
    success: true,
    message: successText
  };
};
```

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Playwright documentation](https://playwright.dev/docs/intro)
- [Playwright API reference](https://playwright.dev/docs/api/class-playwright)
- [Browser automation best practices](https://playwright.dev/docs/best-practices)

## Version history

### v0.1.0 (2024-11-08)

- Initial release
- Basic Playwright script execution
- Support for headless/headed mode
- Per-item processing capability
- Configurable browser timeouts
- Helper functions for common operations
- Containerized environment optimizations
- Enhanced Chromium arguments for Docker compatibility
- Configurable executable path for custom browser installations
