import net from 'node:net';
import * as playwright from 'playwright';
import webpack from 'webpack';
import WebpackDevServer from 'webpack-dev-server';
import makeConfig from '../webpack.config.js';

const BROWSERS = ['chromium', 'firefox', 'webkit'];

const PAGES = [
  'tests/jsunit/vertical_tests.html',
  'tests/jsunit/horizontal_tests.html',
  'tests/workspace_svg/index.html',
  'tests/e2e/vertical.html',
  'tests/e2e/vertical_rtl.html'
];

const getFreePort = () => new Promise((resolve, reject) => {
  const server = net.createServer();
  server.on('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const {port} = server.address();
    server.close(() => resolve(port));
  });
});

const runPage = async (browser, url) => {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.stack || error.message));
  let timeout;
  try {
    await page.goto(url);
    return await Promise.race([
      page.evaluate(() => window.testResultsPromise),
      new Promise((resolve, reject) => {
        timeout = setTimeout(() => reject(new Error('Timed out after 60 seconds')), 60000);
      })
    ]);
  } catch (e) {
    return [{title: '(page did not finish)', error: [e.message, ...pageErrors].join('\n')}];
  } finally {
    clearTimeout(timeout);
    await page.close();
  }
};

const main = async () => {
  const config = makeConfig({}, {mode: 'development'});
  config.infrastructureLogging = {level: 'warn'};
  config.stats = 'errors-warnings';

  const port = await getFreePort();
  const server = new WebpackDevServer({
    ...config.devServer,
    host: '127.0.0.1',
    port,
    client: false,
    liveReload: false,
    devMiddleware: {
      ...config.devServer.devMiddleware,
      stats: 'errors-warnings'
    }
  }, webpack(config));

  await server.start();

  let failed = 0;
  try {
    for (const browserName of BROWSERS) {
      const browser = await playwright[browserName].launch();
      try {
        for (const path of PAGES) {
          const results = await runPage(browser, `http://127.0.0.1:${port}/${path}`);
          const failures = results.filter(result => result.error);
          failed += failures.length;
          console.log(`${browserName} ${path}: ${results.length - failures.length} passed, ${failures.length} failed`);
          for (const failure of failures) {
            console.log(`  FAILED ${failure.title}`);
            console.log(failure.error.replace(/^/gm, '    '));
          }
        }
      } finally {
        await browser.close();
      }
    }
  } finally {
    await server.stop();
  }
  process.exitCode = failed ? 1 : 0;
};

main().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
