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
 * @fileoverview Test utilities.
 * @author marisaleung@google.com (Marisa Leung)
 */
'use strict';

/**
 * The normal blockly event fire function.  We sometimes override this.  This
 * handle lets us reset after an override.
 */
var savedFireFunc = Blockly.Events.fire;

/**
 * A helper function to replace Blockly.Events.fire in tests.
 */
function temporary_fireEvent(event) {
  if (!Blockly.Events.isEnabled()) {
    return;
  }
  Blockly.Events.FIRE_QUEUE_.push(event);
  Blockly.Events.fireNow_();
}

/**
 * Check that two arrays have the same content.
 * @param {!Array.<string>} array1 The first array.
 * @param {!Array.<string>} array2 The second array.
 */
function isEqualArrays(array1, array2) {
  assert.strictEqual(array2.length, array1.length);
  for (var i = 0; i < array1.length; i++) {
    assert.strictEqual(array2[i], array1[i]);
  }
}

/**
 * Replaces methods with mocks for a test, and puts them back afterwards.
 */
class MockControl {
  constructor() {
    this.mocks_ = [];
  }

  /**
   * Replaces scope[funcName] with a mock. Every call to the mock must have
   * the same arguments as the next of expectedCalls, and returns its returns.
   * @param {!Object} scope The object that has the method.
   * @param {string} funcName The method's name.
   * @param {!Array<{args: !Array, returns: *}>} expectedCalls The calls the
   *     method should get, in order.
   */
  mockMethod(scope, funcName, expectedCalls) {
    if (!(funcName in scope)) {
      throw new Error(funcName + ' is not a property of the given scope.');
    }
    const remaining = expectedCalls.slice();
    const mock = (...args) => {
      const expected = remaining.shift();
      if (!expected) {
        assert.fail('Unexpected call to ' + funcName);
      }
      assert.strictEqual(args.length, expected.args.length,
          'Wrong number of arguments to ' + funcName);
      args.forEach((arg, i) => {
        if (arg !== expected.args[i]) {
          assert.deepEqual(arg, expected.args[i],
              'Wrong argument ' + i + ' to ' + funcName);
        }
      });
      return expected.returns;
    };
    this.mocks_.push({
      scope: scope,
      funcName: funcName,
      hadOwnProperty: Object.prototype.hasOwnProperty.call(scope, funcName),
      original: scope[funcName],
      remaining: remaining
    });
    scope[funcName] = mock;
  }

  /**
   * Checks that every mocked method got all of its expected calls.
   */
  verifyAll() {
    for (const mock of this.mocks_) {
      assert.isEmpty(mock.remaining,
          'Missing calls to ' + mock.funcName);
    }
  }

  /**
   * Puts back the methods that were replaced with mocks.
   */
  restoreAll() {
    for (const mock of this.mocks_.reverse()) {
      if (mock.hadOwnProperty) {
        mock.scope[mock.funcName] = mock.original;
      } else {
        delete mock.scope[mock.funcName];
      }
    }
    this.mocks_ = [];
  }
}

/**
 * Mocks a method that takes zero or one argument.
 * @param {!MockControl} mockControl The MockControl for this test.
 * @param {!Object} scope The object that has the method.
 * @param {string} funcName The method's name.
 * @param {Array} parameters The argument of each call, or null if the method
 *     gets no arguments.
 * @param {Array} returnValues The value each call returns. The calls end at
 *     the first falsy value. If this is null, the mock expects one call per
 *     entry in parameters.
 */
function setUpMockMethod(mockControl, scope, funcName, parameters,
    returnValues) {
  const calls = [];
  if (returnValues) {
    for (let i = 0; returnValues[i]; i++) {
      calls.push({
        args: parameters && i < parameters.length ? [parameters[i]] : [],
        returns: returnValues[i]
      });
    }
  } else if (parameters) {
    for (const parameter of parameters) {
      calls.push({args: [parameter], returns: undefined});
    }
  }
  mockControl.mockMethod(scope, funcName, calls);
}

/**
 * Creates a goog.math.Coordinate, which is what Blockly uses for positions.
 * Blockly doesn't expose goog, so this gets the class from a block.
 * @param {!Blockly.Block} block Any block.
 * @param {number} x
 * @param {number} y
 * @return {!Object}
 */
function createCoordinate(block, x, y) {
  return new block.xy_.constructor(x, y);
}

/**
 * Check if a variable with the given values exists.
 * @param {Blockly.Workspace|Blockly.VariableMap} container The workspace  or
 *     variableMap the checked variable belongs to.
 * @param {!string} name The expected name of the variable.
 * @param {!string} type The expected type of the variable.
 * @param {!string} id The expected id of the variable.
 */
function checkVariableValues(container, name, type, id) {
  var variable = container.getVariableById(id);
  assert.isDefined(variable);
  assert.strictEqual(variable.name, name);
  assert.strictEqual(variable.type, type);
  assert.strictEqual(variable.getId(), id);
}

/**
 * Create a test get_var_block.
 * Will fail if get_var_block isn't defined.
 * TODO (fenichel): Rename to createMockVarBlock.
 * @param {!string} variable_id The id of the variable to reference.
 * @return {!Blockly.Block} The created block.
 */
function createMockBlock(variable_id) {
  if (!Blockly.Blocks['get_var_block']) {
    assert.fail();
  }
  // Turn off events to avoid testing XML at the same time.
  Blockly.Events.disable();
  var block = new Blockly.Block(workspace, 'get_var_block');
  block.inputList[0].fieldRow[0].setValue(variable_id);
  Blockly.Events.enable();
  return block;
}

function createTwoVariablesAndBlocks(workspace) {
  // Create two variables of different types.
  workspace.createVariable('name1', 'type1', 'id1');
  workspace.createVariable('name2', 'type2', 'id2');
  // Create blocks to refer to both of them.
  createMockBlock('id1');
  createMockBlock('id2');
}

function createVariableAndBlock(workspace) {
  workspace.createVariable('name1', 'type1', 'id1');
  createMockBlock('id1');
}

function defineGetVarBlock() {
  Blockly.defineBlocksWithJsonArray([{
    "type": "get_var_block",
    "message0": "%1",
    "args0": [
      {
        "type": "field_variable",
        "name": "VAR",
        "variableTypes": ["", "type1", "type2"]
      }
    ]
  }]);
}

function undefineGetVarBlock() {
  delete Blockly.Blocks['get_var_block'];
}
