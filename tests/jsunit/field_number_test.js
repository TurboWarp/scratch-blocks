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
 * @fileoverview Tests for Blockly.FieldNumber
 * @author Anm@anm.me (Andrew n marshall)
 */
'use strict';

test('fieldnumber_constructor', () => {
  // No arguments
  var field = new Blockly.FieldNumber();
  assert.strictEqual('0', field.getValue());

  // Unlike blockly, scratch-blocks doesn't store min, max, and precision.
  // TODO: Update this to check the restrictor, based on min, max, and precision.
  assert.strictEqual(undefined, field.min_);
  assert.strictEqual(undefined, field.max_);
  assert.strictEqual(undefined, field.precision_);

  // Numeric values
  field = new Blockly.FieldNumber(1);
  assert.strictEqual('1', field.getValue());
  field = new Blockly.FieldNumber(1.5);
  assert.strictEqual('1.5', field.getValue());

  // String value
  field = new Blockly.FieldNumber('2');
  assert.strictEqual('2', field.getValue());
  field = new Blockly.FieldNumber('2.5');
  assert.strictEqual('2.5', field.getValue());

  // All values
  field = new Blockly.FieldNumber(
    /* value */ 0,
    /* min */ -128,
    /* max */ 127,
    /* precision */ 1);
  // Unlike blockly, scratch-blocks doesn't store min, max, and precision.
  assert.strictEqual('0', field.getValue());
  assert.strictEqual(undefined, field.min_);
  assert.strictEqual(undefined, field.max_);
  assert.strictEqual(undefined, field.precision_);

  // Bad value defaults to '0'
  field = new Blockly.FieldNumber('bad');
  assert.strictEqual('0', field.getValue());
  field = new Blockly.FieldNumber(NaN);
  assert.strictEqual('0', field.getValue());
});

test('fieldnumber_fromJson', () => {
  assert.strictEqual('0', Blockly.FieldNumber.fromJson({}).getValue());
  assert.strictEqual('1', Blockly.FieldNumber.fromJson({ value: 1 }).getValue());

  // All options, but scratch-blocks parses min/max/precision differently from
  // Blockly.  See notes in field_number.js.
  var field = Blockly.FieldNumber.fromJson({
      value: 0,
      min: -128,
      max: 127,
      precision: 1
  });
  assert.strictEqual('0', field.getValue());
});
