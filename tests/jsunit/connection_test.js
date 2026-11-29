/**
 * @license
 * Blockly Tests
 *
 * Copyright 2016 Google Inc.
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
 * @fileoverview Tests for connection logic.
 * @author fenichel@google.com (Rachel Fenichel)
 */
'use strict';

var input;
var output;
var previous;
var next;

var dummyWorkspace;

function connectionTest_setUp() {
  dummyWorkspace = {};
  function createDummyBlock() {
    return {
      workspace: dummyWorkspace,
      isShadow: function() {return false;}
    };
  }
  input = new Blockly.Connection(createDummyBlock(),
      Blockly.INPUT_VALUE);
  output = new Blockly.Connection(createDummyBlock(),
      Blockly.OUTPUT_VALUE);
  previous = new Blockly.Connection(createDummyBlock(),
      Blockly.PREVIOUS_STATEMENT);
  next = new Blockly.Connection(createDummyBlock(),
      Blockly.NEXT_STATEMENT);
}

function connectionTest_tearDown() {
  input = null;
  output = null;
  previous = null;
  next = null;
  dummyWorkspace = null;
}

var isMovableFn = function() { return true; };
/**
 * These tests check that the reasons for failures to connect are consistent
 * (internal view of error states).
 */
test('CanConnectWithReason_TargetNull', () => {
  connectionTest_setUp();

  assert.strictEqual(input.canConnectWithReason_(null), Blockly.Connection.REASON_TARGET_NULL);

  connectionTest_tearDown();
});

test('CanConnectWithReason_Disconnect', () => {
  connectionTest_setUp();

  var tempConnection = new Blockly.Connection({workspace: dummyWorkspace, isMovable: isMovableFn},
      Blockly.OUTPUT_VALUE);
  Blockly.Connection.connectReciprocally_(input, tempConnection);
  assert.strictEqual(input.canConnectWithReason_(output), Blockly.Connection.CAN_CONNECT);

  connectionTest_tearDown();
});

test('CanConnectWithReason_DifferentWorkspaces', () => {
  connectionTest_setUp();

  input = new Blockly.Connection({workspace: {}}, Blockly.INPUT_VALUE);
  output = new Blockly.Connection({workspace: dummyWorkspace},
      Blockly.OUTPUT_VALUE);

  assert.strictEqual(input.canConnectWithReason_(output), Blockly.Connection.REASON_DIFFERENT_WORKSPACES);

  connectionTest_tearDown();
});


test('CanConnectWithReason_Self', () => {
  connectionTest_setUp();

  var block = {type_: "test block"};
  input.sourceBlock_ = block;
  assert.strictEqual(input.canConnectWithReason_(input), Blockly.Connection.REASON_SELF_CONNECTION);

  connectionTest_tearDown();
});

test('CanConnectWithReason_Type', () => {
  connectionTest_setUp();

  assert.strictEqual(input.canConnectWithReason_(previous), Blockly.Connection.REASON_WRONG_TYPE);
  assert.strictEqual(input.canConnectWithReason_(next), Blockly.Connection.REASON_WRONG_TYPE);

  assert.strictEqual(output.canConnectWithReason_(previous), Blockly.Connection.REASON_WRONG_TYPE);
  assert.strictEqual(output.canConnectWithReason_(next), Blockly.Connection.REASON_WRONG_TYPE);

  assert.strictEqual(previous.canConnectWithReason_(input), Blockly.Connection.REASON_WRONG_TYPE);
  assert.strictEqual(previous.canConnectWithReason_(output), Blockly.Connection.REASON_WRONG_TYPE);

  assert.strictEqual(next.canConnectWithReason_(input), Blockly.Connection.REASON_WRONG_TYPE);
  assert.strictEqual(next.canConnectWithReason_(output), Blockly.Connection.REASON_WRONG_TYPE);

  connectionTest_tearDown();
});

test('CanConnectWithReason_CanConnect', () => {
  connectionTest_setUp();

  assert.strictEqual(previous.canConnectWithReason_(next), Blockly.Connection.CAN_CONNECT);
  assert.strictEqual(next.canConnectWithReason_(previous), Blockly.Connection.CAN_CONNECT);
  assert.strictEqual(input.canConnectWithReason_(output), Blockly.Connection.CAN_CONNECT);
  assert.strictEqual(output.canConnectWithReason_(input), Blockly.Connection.CAN_CONNECT);

  connectionTest_tearDown();
});

/**
 * The next set of tests checks that exceptions are being thrown at the correct
 * times (external view of errors).
 */
test('CheckConnection_Self', () => {
  connectionTest_setUp();
  var block = {type_: "test block"};
  input.sourceBlock_ = block;
  try {
    input.checkConnection_(input);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypeInputPrev', () => {
  connectionTest_setUp();
  try {
    input.checkConnection_(previous);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypeInputNext', () => {
  connectionTest_setUp();
  try {
    input.checkConnection_(next);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypeOutputPrev', () => {
  connectionTest_setUp();
  try {
    output.checkConnection_(previous);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypePrevInput', () => {
  connectionTest_setUp();
  try {
    previous.checkConnection_(input);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypePrevOutput', () => {
  connectionTest_setUp();
  try {
    previous.checkConnection_(output);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypeNextInput', () => {
  connectionTest_setUp();
  try {
    next.checkConnection_(input);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('CheckConnection_TypeNextOutput', () => {
  connectionTest_setUp();
  try {
    next.checkConnection_(output);
    assert.fail();
  } catch (e) {
    // expected
  }

  connectionTest_tearDown();
});

test('isConnectionAllowed_Distance', () => {
  var sharedWorkspace = {};
  // Two connections of opposite types near each other.
  var one = helper_createConnection(5 /* x */, 10 /* y */,
      Blockly.INPUT_VALUE, null, true);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  var two = helper_createConnection(10 /* x */, 15 /* y */,
      Blockly.OUTPUT_VALUE, null, true);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  assert.isTrue(two.isConnectionAllowed(one, 20.0));
  // Move connections farther apart.
  two.x_ = 100;
  two.y_ = 100;
  assert.isFalse(two.isConnectionAllowed(one, 20.0));
});

test('isConnectionAllowed_Unrendered', () => {
  var sharedWorkspace = {};

  var one = helper_createConnection(5 /* x */, 10 /* y */,
      Blockly.INPUT_VALUE);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  // Don't offer to connect a left (male) value plug to
  // an available right (female) value plug.
  // Unlike in Blockly, you can't do this even if the left value plug isn't
  // already connected.
  var two = helper_createConnection(0, 0, Blockly.OUTPUT_VALUE);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  assert.isFalse(one.isConnectionAllowed(two));
  var three = helper_createConnection(0, 0, Blockly.INPUT_VALUE);
  three.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  Blockly.Connection.connectReciprocally_(two, three);
  assert.isFalse(one.isConnectionAllowed(two));

  // Don't connect two connections on the same block.
  two.sourceBlock_ = one.sourceBlock_;
  assert.isFalse(one.isConnectionAllowed(two));
});

test('isConnectionAllowed_NoNext', () => {
  var sharedWorkspace = {};
  var one = helper_createConnection(0, 0, Blockly.NEXT_STATEMENT);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  one.sourceBlock_.nextConnection = one;

  var two = helper_createConnection(0, 0, Blockly.PREVIOUS_STATEMENT);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  two.sourceBlock_.previousConnection = two;

  assert.isTrue(two.isConnectionAllowed(one));

  var three = helper_createConnection(0, 0, Blockly.PREVIOUS_STATEMENT);
  three.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  three.sourceBlock_.previousConnection = three;
  Blockly.Connection.connectReciprocally_(one, three);

  // A terminal block is allowed to replace another terminal block.
  assert.isTrue(two.isConnectionAllowed(one));
});

test('isConnectionAllowed_InsertionMarker', () => {
  var sharedWorkspace = {};
  // Two connections of opposite types near each other.
  var one = helper_createConnection(5 /* x */, 10 /* y */,
      Blockly.INPUT_VALUE);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);

  // The second one is an insertion marker.
  var two = helper_createConnection(10 /* x */, 15 /* y */,
      Blockly.OUTPUT_VALUE);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  two.sourceBlock_.isInsertionMarker = function() {
      return true;
    };

  assert.isFalse(one.isConnectionAllowed(two, 20.0));
});

test('CheckConnection_Okay', () => {
  connectionTest_setUp();
  previous.checkConnection_(next);
  next.checkConnection_(previous);
  input.checkConnection_(output);
  output.checkConnection_(input);

  connectionTest_tearDown();
});

test('canConnectWithReason_Procedures_WrongBlockType', () => {
  var sharedWorkspace = {};
  var one = helper_createConnection(0, 0, Blockly.NEXT_STATEMENT);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  one.sourceBlock_.type = Blockly.PROCEDURES_DEFINITION_BLOCK_TYPE;
  // Make one be the connection on its source block's input.
  one.sourceBlock_.getInput = function() {
    return {
      connection: one
    };
  };

  var two = helper_createConnection(0, 0, Blockly.PREVIOUS_STATEMENT);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  // Fail because two's source block is the wrong type.
  two.sourceBlock_.type = 'wrong_type';
  assert.strictEqual(one.canConnectWithReason_(two), Blockly.Connection.REASON_CUSTOM_PROCEDURE);
});

test('canConnectWithReason_Procedures_Pass', () => {
  var sharedWorkspace = {};
  var one = helper_createConnection(0, 0, Blockly.NEXT_STATEMENT);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  one.sourceBlock_.type = Blockly.PROCEDURES_DEFINITION_BLOCK_TYPE;
  // Make one be the connection on its source block's input.
  one.sourceBlock_.getInput = function() {
    return {
      connection: one
    };
  };
  var two = helper_createConnection(0, 0, Blockly.PREVIOUS_STATEMENT);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  two.sourceBlock_.type = Blockly.PROCEDURES_PROTOTYPE_BLOCK_TYPE;
  assert.strictEqual(one.canConnectWithReason_(two), Blockly.Connection.CAN_CONNECT);
});

test('canConnectWithReason_Procedures_NextConnection', () => {
  var sharedWorkspace = {};
  var one = helper_createConnection(0, 0, Blockly.NEXT_STATEMENT);
  one.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  one.sourceBlock_.type = Blockly.PROCEDURES_DEFINITION_BLOCK_TYPE;
  // One is the next connection, not an input connection
  one.sourceBlock_.nextConnection = one;
  one.sourceBlock_.getInput = function() {
    return {
      connection: null
    };
  };
  var two = helper_createConnection(0, 0, Blockly.PREVIOUS_STATEMENT);
  two.sourceBlock_ = helper_makeSourceBlock(sharedWorkspace);
  // It should be okay, even if two's source block has the wrong type, because
  // it's not trying to connect to the input.
  two.sourceBlock_.type = 'wrong_type';
  assert.strictEqual(one.canConnectWithReason_(two), Blockly.Connection.CAN_CONNECT);
});
