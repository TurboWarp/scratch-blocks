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

test('prefix', () => {
  var generator = new Blockly.Generator('INTERCAL');
  assert.strictEqual(generator.prefixLines('', ''), '', 'Prefix nothing.');
  assert.strictEqual(generator.prefixLines('Hello', '@'), '@Hello', 'Prefix a word.');
  assert.strictEqual(generator.prefixLines('Hello\n', '12'), '12Hello\n', 'Prefix one line.');
  assert.strictEqual(generator.prefixLines('Hello\nWorld\n', '***'), '***Hello\n***World\n', 'Prefix two lines.');
});
