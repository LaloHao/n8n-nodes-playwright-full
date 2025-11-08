# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-11-08

### Added

#### Core Features
- **Playwright Script Node**: Execute custom JavaScript code with full Playwright browser automation capabilities
- **Headless/Headed Mode**: Toggle between headless (background) and headed (visible browser) execution
- **Per-Item Processing**: Choose to execute scripts for each input item individually or process all items at once
- **Configurable Timeouts**: Set custom navigation timeouts for page loading operations
- **Custom Browser Path**: Specify custom Chromium/Chrome executable path for containerized environments

#### Script Environment
- **Full Playwright API Access**: Direct access to `page`, `browser`, and `context` objects
- **Input Data Handling**: Access to input `items` from previous nodes and custom `params` object
- **Helper Functions**: Built-in utilities for common browser operations:
  - `waitFor(selector)`: Wait for elements to appear
  - `text(selector)`: Extract text content from elements
  - `attr(selector, name)`: Get element attribute values
  - `evaluate(fn, ...args)`: Execute functions in browser context
  - `goto(url, options)`: Navigate to URLs
  - `screenshot(options)`: Take page screenshots

#### Browser Compatibility
- **Enhanced Chromium Arguments**: Comprehensive set of browser arguments for containerized environments
- **Docker Optimization**: Special configuration for Alpine Linux and Docker containers
- **D-Bus and Graphics Handling**: Proper error handling for headless server environments
- **Security Arguments**: Sandbox disabling and security optimizations for container execution

#### TypeScript Support
- **Full Type Safety**: Complete TypeScript implementation with proper type definitions
- **Generic Type Handling**: Flexible input/output type system using JsonValue, JsonObject, and JsonArray
- **Interface Definitions**: Clear type definitions for all script inputs and browser configurations

#### Error Handling
- **Graceful Browser Cleanup**: Proper cleanup of browser, context, and page resources
- **Comprehensive Error Messages**: Detailed error reporting for debugging
- **Timeout Management**: Configurable timeouts with proper error handling

#### Development Features
- **ESLint Configuration**: Modern ESLint setup with TypeScript support
- **Build System**: Automated TypeScript compilation and packaging
- **n8n Integration**: Full compatibility with n8n community node standards

### Technical Details

#### Dependencies
- **Playwright**: v1.56.1 for browser automation
- **vm2**: v3.10.0 for secure script execution sandbox
- **n8n-workflow**: Peer dependency for n8n integration

#### Browser Support
- **Chromium**: Primary browser engine with extensive compatibility arguments
- **Alpine Linux**: Optimized for Alpine-based Docker containers
- **System Dependencies**: Automatic handling of required system libraries

#### Security Features
- **Sandboxed Execution**: Scripts run in isolated vm2 environment
- **Browser Security**: Comprehensive security argument configuration
- **Resource Limits**: Proper resource management and cleanup

### Configuration Options

#### Node Parameters
- **Script**: JavaScript code editor with syntax highlighting
- **Headless Mode**: Boolean toggle for browser visibility (default: true)
- **Navigation Timeout**: Millisecond timeout for page operations (default: 30000)
- **Extra Parameters**: JSON object for script configuration
- **Per Item Processing**: Boolean for execution mode selection (default: false)
- **Executable Path**: Custom browser executable path (default: /usr/bin/chromium)

#### Browser Launch Options
- Enhanced argument set for containerized environments
- Conditional executable path configuration
- Optimized for headless server deployment

### Known Issues
- Container environments may require specific system dependencies
- Some advanced Playwright features may need additional browser arguments
- D-Bus warnings in containerized environments are cosmetic and don't affect functionality

### Migration Guide
This is the initial release, no migration required.

### Breaking Changes
None - initial release.

### Deprecations
None - initial release.

---

## Development Notes

### Build Process
1. TypeScript compilation with full type checking
2. Automated linting with ESLint
3. npm packaging for distribution
4. Docker container compatibility testing

### Testing Environment
- Tested on n8n v1.17.0+
- Verified in Alpine Linux Docker containers
- Playwright v1.56.1 compatibility confirmed
- TypeScript 5.0+ support validated

### Future Roadmap
- Additional browser engines (Firefox, WebKit)
- Enhanced debugging capabilities
- Visual workflow builder integration
- Performance optimization features
