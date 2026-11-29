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
'use strict';

/**  Ensure a block can be instantiated from a JSON definition.  */
test('json_minimal', () => {
  var BLOCK_TYPE = 'test_json_minimal';

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.type, BLOCK_TYPE);
    // TODO: asserts
  } finally {
    block.dispose();
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
  }
});

/**  Ensure message0 creates an input.  */
test('json_message0', () => {
  var BLOCK_TYPE = 'test_json_message0';
  var MESSAGE0 = 'message0';

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE,
      "message0": MESSAGE0
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.inputList.length, 1);
    assert.strictEqual(block.inputList[0].fieldRow.length, 1);
    var textField = block.inputList[0].fieldRow[0];
    assert.strictEqual(textField.constructor, Blockly.FieldLabel);
    assert.strictEqual(textField.getText(), MESSAGE0);
  } finally {
    block && block.dispose();
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
  }
});

/**  Ensure message1 creates a new input.  */
test('json_message1', () => {
  var BLOCK_TYPE = 'test_json_message1';
  var MESSAGE0 = 'message0';
  var MESSAGE1 = 'message1';

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE,
      "message0": MESSAGE0,
      "message1": MESSAGE1
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.inputList.length, 2);

    assert.strictEqual(block.inputList[0].fieldRow.length, 1);
    var textField = block.inputList[0].fieldRow[0];
    assert.strictEqual(textField.constructor, Blockly.FieldLabel);
    assert.strictEqual(textField.getText(), MESSAGE0);

    assert.strictEqual(block.inputList[1].fieldRow.length, 1);
    var textField = block.inputList[1].fieldRow[0];
    assert.strictEqual(textField.constructor, Blockly.FieldLabel);
    assert.strictEqual(textField.getText(), MESSAGE1);
  } finally {
    block && block.dispose();
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
  }
});

/**  Ensure message string is dereferenced.  */
test('json_message0_i18n', () => {
  var BLOCK_TYPE = 'test_json_message0_i18n';
  var MESSAGE0 = '%{BKY_MESSAGE}';
  var MESSAGE = 'message';

  Blockly.Msg['MESSAGE'] = MESSAGE;

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE,
      "message0": MESSAGE0
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.inputList.length, 1);
    assert.strictEqual(block.inputList[0].fieldRow.length, 1);
    var textField = block.inputList[0].fieldRow[0];
    assert.strictEqual(textField.constructor, Blockly.FieldLabel);
    assert.strictEqual(textField.getText(), MESSAGE);
  } finally {
    block && block.dispose(); // Disposes of textField, too.
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
    delete Blockly.Msg['MESSAGE'];
  }
});

test('json_dropdown', () => {
  var BLOCK_TYPE = 'test_json_dropdown';
  var FIELD_NAME = 'FIELD_NAME';
  var LABEL0 = 'LABEL0';
  var VALUE0 = 'VALUE0';
  var LABEL1 = 'LABEL1';
  var VALUE1 = 'VALUE1';

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE,
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": FIELD_NAME,
          "options": [
            [LABEL0, VALUE0],
            [LABEL1, VALUE1]
          ]
        }
      ]
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.inputList.length, 1);
    assert.strictEqual(block.inputList[0].fieldRow.length, 1);
    var dropdown = block.inputList[0].fieldRow[0];
    assert.strictEqual(block.getField(FIELD_NAME), dropdown);
    assert.strictEqual(dropdown.constructor, Blockly.FieldDropdown);
    assert.strictEqual(dropdown.getValue(), VALUE0);

    var options = dropdown.getOptions();
    assert.strictEqual(options[0][0], LABEL0);
    assert.strictEqual(options[0][1], VALUE0);
    assert.strictEqual(options[1][0], LABEL1);
    assert.strictEqual(options[1][1], VALUE1);
  } finally {
    block && block.dispose();  // Disposes of dropdown, too.
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
  }
});

test('json_dropdown_image', () => {
  var BLOCK_TYPE = 'test_json_dropdown';
  var FIELD_NAME = 'FIELD_NAME';
  var IMAGE1_ALT_TEXT = 'Localized message.';
  Blockly.Msg['ALT_TEXT'] = IMAGE1_ALT_TEXT;
  var IMAGE0 = {
    'width': 12,
    'height': 34,
    'src': 'http://image0.src',
    'alt': 'IMAGE0 alt text'
  };
  var VALUE0 = 'VALUE0';
  var IMAGE1 = {
    'width': 56,
    'height': 78,
    'src': 'http://image1.src',
    'alt': '%{BKY_ALT_TEXT}'
  };
  var VALUE1 = 'VALUE1';
  var IMAGE2 = {
    'width': 90,
    'height': 123,
    'src': 'http://image2.src'
  };
  var VALUE2 = 'VALUE2';

  var workspace = new Blockly.Workspace();
  var block;
  try {
    Blockly.defineBlocksWithJsonArray([{
      "type": BLOCK_TYPE,
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": FIELD_NAME,
          "options": [
            [IMAGE0, VALUE0],
            [IMAGE1, VALUE1],
            [IMAGE2, VALUE2]
          ]
        }
      ]
    }]);

    block = new Blockly.Block(workspace, BLOCK_TYPE);
    assert.strictEqual(block.inputList.length, 1);
    assert.strictEqual(block.inputList[0].fieldRow.length, 1);
    var dropdown = block.inputList[0].fieldRow[0];
    assert.strictEqual(block.getField(FIELD_NAME), dropdown);
    assert.strictEqual(dropdown.constructor, Blockly.FieldDropdown);
    assert.strictEqual(dropdown.getValue(), VALUE0);

    var options = dropdown.getOptions();
    var image0 = options[0][0];
    assert.strictEqual(image0.width, IMAGE0.width);
    assert.strictEqual(image0.height, IMAGE0.height);
    assert.strictEqual(image0.src, IMAGE0.src);
    assert.strictEqual(image0.alt, IMAGE0.alt);
    assert.strictEqual(options[0][1], VALUE0);

    var image1 = options[1][0];
    assert.strictEqual(image1.width, IMAGE1.width);
    assert.strictEqual(image1.height, IMAGE1.height);
    assert.strictEqual(image1.src, IMAGE1.src);
    assert.strictEqual(IMAGE1_ALT_TEXT, IMAGE1.alt);  // Via Msg reference
    assert.strictEqual(options[1][1], VALUE1);

    var image2 = options[2][0];
    assert.strictEqual(image2.width, IMAGE2.width);
    assert.strictEqual(image2.height, IMAGE2.height);
    assert.strictEqual(image2.src, IMAGE2.src);
    assert.isTrue(image2.alt == null);  // No alt specified.
    assert.strictEqual(options[2][1], VALUE2);
  } finally {
    block && block.dispose();  // Disposes of dropdown, too.
    workspace.dispose();
    delete Blockly.Blocks[BLOCK_TYPE];
    delete Blockly.Msg['ALTTEXT'];
  }
});

