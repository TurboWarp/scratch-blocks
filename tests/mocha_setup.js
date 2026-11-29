/* global mocha */

mocha.setup({
  ui: 'tdd',
  reporter: 'html'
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
  });
});
