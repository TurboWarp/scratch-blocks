/**
 * @license
 * Blockly Tests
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
 * @fileoverview Tests for variable model.
 * @author marisaleung@google.com (Marisa Leung)
 */
'use strict';

var variable;
var workspace;

function variableModelTest_setUp() {
  workspace = new Blockly.Workspace();
}

function variableModelTest_tearDown() {
  workspace.dispose();
  variable = null;
}

/**
 * These tests check the constructor of the variable model.
 */
test('Init_Trivial', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test', 'test_type',
    'test_id');
  assert.strictEqual(variable.name, 'test');
  assert.strictEqual(variable.type, 'test_type');
  assert.strictEqual(variable.id_, 'test_id');
  variableModelTest_tearDown();
});

test('Init_NullType', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test', null, 'test_id');
  assert.strictEqual(variable.type, '');
  variableModelTest_tearDown();
});

test('Init_UndefinedType', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test', undefined, 'test_id');
  assert.strictEqual(variable.type, '');
  variableModelTest_tearDown();
});

test('Init_NullId', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test', 'test_type', null);
  assert.strictEqual(variable.name, 'test');
  assert.strictEqual(variable.type, 'test_type');
  assert.isNotNull(variable.id_);
  variableModelTest_tearDown();
});

test('Init_UndefinedId', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test', 'test_type', undefined);
  assert.strictEqual(variable.name, 'test');
  assert.strictEqual(variable.type, 'test_type');
  assert.isNotNull(variable.id_);
  variableModelTest_tearDown();
});

test('Init_OnlyNameProvided', () => {
  variableModelTest_setUp();
  variable = new Blockly.VariableModel(workspace, 'test');
  assert.strictEqual(variable.name, 'test');
  assert.strictEqual(variable.type, '');
  assert.isNotNull(variable.id_);
  variableModelTest_tearDown();
});
