/**
 * @license
 * Visual Blocks Editor
 *
 * Copyright 2017 Google Inc.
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

 /**
 * @fileoverview Tests for Blockly.FieldAngle
 * @author Anm@anm.me (Andrew n marshall)
 */
'use strict';

test('fieldangle_constructor', () => {
  assert.strictEqual('0', new Blockly.FieldAngle().getValue());
  assert.strictEqual('0', new Blockly.FieldAngle(null).getValue());
  assert.strictEqual('0', new Blockly.FieldAngle(undefined).getValue());
  assert.strictEqual('1', new Blockly.FieldAngle(1).getValue());
  assert.strictEqual('1.5', new Blockly.FieldAngle(1.5).getValue());
  assert.strictEqual('2', new Blockly.FieldAngle('2').getValue());
  assert.strictEqual('2.5', new Blockly.FieldAngle('2.5').getValue());

  // Bad values
  assert.strictEqual('0', new Blockly.FieldAngle('bad').getValue());
  assert.strictEqual('0', new Blockly.FieldAngle(NaN).getValue());
});

test('fieldangle_fromJson', () => {
  assert.strictEqual('0', Blockly.FieldAngle.fromJson({}).getValue());
  assert.strictEqual('1', Blockly.FieldAngle.fromJson({ angle: 1 }).getValue());
});
