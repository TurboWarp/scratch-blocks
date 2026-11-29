/* global mocha */

mocha.setup({
  ui: 'tdd',
  reporter: 'html'
});

// The test runner awaits this instead of polling the page, because some tests
// replace the page's timers and requestAnimationFrame with fakes.
let resolveTestResults;
window.testResultsPromise = new Promise(resolve => {
  resolveTestResults = resolve;
});

window.addEventListener('load', () => {
  const results = [];
  const runner = mocha.run();
  runner.on('pass', test => {
    results.push({title: test.fullTitle(), error: null});
  });
  runner.on('fail', (test, error) => {
    results.push({title: test.fullTitle(), error: error + '\n' + error.stack});
  });
  runner.on('end', () => {
    window.testResults = results;
    resolveTestResults(results);
  });
});
