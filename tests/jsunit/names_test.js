/**
 * @license
 * Blockly Tests
 *
 * Copyright 2012 Google Inc.
 * https://developers.google.com/blockly/
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
'use strict';

test('safeName', () => {
  var varDB = new Blockly.Names('window,door');
  assert.strictEqual(varDB.safeName_(''), 'unnamed', 'SafeName empty.');
  assert.strictEqual(varDB.safeName_('foobar'), 'foobar', 'SafeName ok.');
  assert.strictEqual(varDB.safeName_('9lives'), 'my_9lives', 'SafeName number start.');
  assert.strictEqual(varDB.safeName_('lives9'), 'lives9', 'SafeName number end.');
  assert.strictEqual(varDB.safeName_('!@#$'), '____', 'SafeName special chars.');
  assert.strictEqual(varDB.safeName_('door'), 'door', 'SafeName reserved.');
});

test('getName', () => {
  var varDB = new Blockly.Names('window,door');
  assert.strictEqual(varDB.getName('Foo.bar', 'var'), 'Foo_bar', 'Name add #1.');
  assert.strictEqual(varDB.getName('Foo.bar', 'var'), 'Foo_bar', 'Name get #1.');
  assert.strictEqual(varDB.getName('Foo bar', 'var'), 'Foo_bar2', 'Name add #2.');
  assert.strictEqual(varDB.getName('foo BAR', 'var'), 'Foo_bar2', 'Name get #2.');
  assert.strictEqual(varDB.getName('door', 'var'), 'door2', 'Name add #3.');
  assert.strictEqual(varDB.getName('Foo.bar', 'proc'), 'Foo_bar3', 'Name add #4.');
  assert.strictEqual(varDB.getName('Foo.bar', 'var'), 'Foo_bar', 'Name get #1b.');
  assert.strictEqual(varDB.getName('Foo.bar', 'proc'), 'Foo_bar3', 'Name get #4.');
});

test('getDistinctName', () => {
  var varDB = new Blockly.Names('window,door');
  assert.strictEqual(varDB.getDistinctName('Foo.bar', 'var'), 'Foo_bar', 'Name distinct #1.');
  assert.strictEqual(varDB.getDistinctName('Foo.bar', 'var'), 'Foo_bar2', 'Name distinct #2.');
  assert.strictEqual(varDB.getDistinctName('Foo.bar', 'proc'), 'Foo_bar3', 'Name distinct #3.');
  varDB.reset();
  assert.strictEqual(varDB.getDistinctName('Foo.bar', 'var'), 'Foo_bar', 'Name distinct #4.');
});

test('nameEquals', () => {
  assert.isTrue(Blockly.Names.equals('Foo.bar', 'Foo.bar'), 'Name equals #1.');
  assert.isFalse(Blockly.Names.equals('Foo.bar', 'Foo_bar'), 'Name equals #2.');
  assert.isTrue(Blockly.Names.equals('Foo.bar', 'FOO.BAR'), 'Name equals #3.');
});
