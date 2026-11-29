/**
 * @license
 * Visual Blocks Editor
 *
 * Copyright 2011 Google Inc.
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

test('genUid', () => {
  var uuids = {};
  for (var i = 0; i < 1000; i++) {
    var uuid = Blockly.utils.genUid();
    assert.isFalse(uuid in uuids, 'UUID different: ' + uuid);
    uuids[uuid] = true;
  }
});

test('addClass', () => {
  var p = document.createElement('p');
  Blockly.utils.addClass(p, 'one');
  assert.strictEqual(p.className, 'one', 'Adding "one"');
  Blockly.utils.addClass(p, 'one');
  assert.strictEqual(p.className, 'one', 'Adding duplicate "one"');
  Blockly.utils.addClass(p, 'two');
  assert.strictEqual(p.className, 'one two', 'Adding "two"');
  Blockly.utils.addClass(p, 'two');
  assert.strictEqual(p.className, 'one two', 'Adding duplicate "two"');
  Blockly.utils.addClass(p, 'three');
  assert.strictEqual(p.className, 'one two three', 'Adding "three"');
});

test('hasClass', () => {   
   var p = document.createElement('p');    
   p.className = ' one three  two three  ';    
   assert.isTrue(Blockly.utils.hasClass(p, 'one'), 'Has "one"');   
   assert.isTrue(Blockly.utils.hasClass(p, 'two'), 'Has "two"');   
   assert.isTrue(Blockly.utils.hasClass(p, 'three'), 'Has "three"');   
   assert.isFalse(Blockly.utils.hasClass(p, 'four'), 'Has no "four"');   
   assert.isFalse(Blockly.utils.hasClass(p, 't'), 'Has no "t"');   
 });

test('removeClass', () => {
  var p = document.createElement('p');
  p.className = ' one three  two three  ';
  Blockly.utils.removeClass(p, 'two');
  assert.strictEqual(p.className, 'one three three', 'Removing "two"');
  Blockly.utils.removeClass(p, 'four');
  assert.strictEqual(p.className, 'one three three', 'Removing "four"');
  Blockly.utils.removeClass(p, 'three');
  assert.strictEqual(p.className, 'one', 'Removing "three"');
  Blockly.utils.removeClass(p, 'ne');
  assert.strictEqual(p.className, 'one', 'Removing "ne"');
  Blockly.utils.removeClass(p, 'one');
  assert.strictEqual(p.className, '', 'Removing "one"');
  Blockly.utils.removeClass(p, 'zero');
  assert.strictEqual(p.className, '', 'Removing "zero"');
});

test('tokenizeInterpolation', () => {
  var tokens = Blockly.utils.tokenizeInterpolation('');
  assert.deepEqual(tokens, [], 'Null interpolation');

  tokens = Blockly.utils.tokenizeInterpolation('Hello');
  assert.deepEqual(tokens, ['Hello'], 'No interpolation');
  
  tokens = Blockly.utils.tokenizeInterpolation('Hello%World');
  assert.deepEqual(tokens, ['Hello%World'], 'Unescaped %.');
  
  tokens = Blockly.utils.tokenizeInterpolation('Hello%%World');
  assert.deepEqual(tokens, ['Hello%World'], 'Escaped %.');
  
  tokens = Blockly.utils.tokenizeInterpolation('Hello %1 World');
  assert.deepEqual(tokens, ['Hello ', 1, ' World'], 'Interpolation.');
  
  tokens = Blockly.utils.tokenizeInterpolation('%123Hello%456World%789');
  assert.deepEqual(tokens, [123, 'Hello', 456, 'World', 789], 'Interpolations.');
  
  tokens = Blockly.utils.tokenizeInterpolation('%%%x%%0%00%01%');
  assert.deepEqual(tokens, ['%%x%0', 0, 1, '%'], 'Torture interpolations.');

  Blockly.Msg = Blockly.Msg || {};

  Blockly.Msg.STRING_REF = 'test string';
  tokens = Blockly.utils.tokenizeInterpolation('%{bky_string_ref}');
  assert.deepEqual(tokens, ['test string'], 'String table reference, lowercase');
  tokens = Blockly.utils.tokenizeInterpolation('%{BKY_STRING_REF}');
  assert.deepEqual(tokens, ['test string'], 'String table reference, uppercase');

  Blockly.Msg.WITH_PARAM = 'before %1 after';
  tokens = Blockly.utils.tokenizeInterpolation('%{bky_with_param}');
  assert.deepEqual(tokens, ['before ', 1, ' after'], 'String table reference, with parameter');

  Blockly.Msg.RECURSE = 'before %{bky_string_ref} after';
  tokens = Blockly.utils.tokenizeInterpolation('%{bky_recurse}');
  assert.deepEqual(tokens, ['before test string after'], 'String table reference, with subreference');

  // Error cases...
  tokens = Blockly.utils.tokenizeInterpolation('%{bky_undefined}');
  assert.deepEqual(tokens, ['%{bky_undefined}'], 'Undefined string table reference');

  Blockly.Msg['1'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{1} after');
  assert.deepEqual(tokens, ['before %{1} after'], 'Invalid initial digit in string table reference');

  Blockly.Msg['TWO WORDS'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{two words} after');
  assert.deepEqual(tokens, ['before %{two words} after'], 'Invalid character in string table reference: space');

  Blockly.Msg['TWO-WORDS'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{two-words} after');
  assert.deepEqual(tokens, ['before %{two-words} after'], 'Invalid character in string table reference: dash');

  Blockly.Msg['TWO.WORDS'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{two.words} after');
  assert.deepEqual(tokens, ['before %{two.words} after'], 'Invalid character in string table reference: period');

  Blockly.Msg['AB&C'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{ab&c} after');
  assert.deepEqual(tokens, ['before %{ab&c} after'], 'Invalid character in string table reference: &');

  Blockly.Msg['UNCLOSED'] = 'Will not match';
  tokens = Blockly.utils.tokenizeInterpolation('before %{unclosed');
  assert.deepEqual(tokens, ['before %{unclosed'], 'String table reference, with parameter');
});

test('replaceMessageReferences', () => {
  Blockly.Msg = Blockly.Msg || {};
  Blockly.Msg.STRING_REF = 'test string';

  var resultString = Blockly.utils.replaceMessageReferences('');
  assert.strictEqual(resultString, '', 'Empty string produces empty string');

  resultString = Blockly.utils.replaceMessageReferences('%{bky_string_ref}');
  assert.strictEqual(resultString, 'test string', 'Message ref dereferenced.');
  resultString = Blockly.utils.replaceMessageReferences('before %{bky_string_ref} after');
  assert.strictEqual(resultString, 'before test string after', 'Message ref dereferenced.');

  resultString = Blockly.utils.replaceMessageReferences('%1');
  assert.strictEqual(resultString, '%1', 'Interpolation tokens ignored.');
  resultString = Blockly.utils.replaceMessageReferences('%1 %2');
  assert.strictEqual(resultString, '%1 %2', 'Interpolation tokens ignored.');
  resultString = Blockly.utils.replaceMessageReferences('before %1 after');
  assert.strictEqual(resultString, 'before %1 after', 'Interpolation tokens ignored.');

  resultString = Blockly.utils.replaceMessageReferences('%%');
  assert.strictEqual(resultString, '%', 'Escaped %');
  resultString = Blockly.utils.replaceMessageReferences('%%{bky_string_ref}');
  assert.strictEqual(resultString, '%{bky_string_ref}', 'Escaped %');

  resultString = Blockly.utils.replaceMessageReferences('%a');
  assert.strictEqual(resultString, '%a', 'Unrecognized % escape code treated as literal');
});
