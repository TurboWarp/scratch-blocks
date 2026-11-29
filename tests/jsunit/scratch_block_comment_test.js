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
'use strict';

var block;
var workspace;
var originalCreateIcon = Blockly.ScratchBlockComment.createIcon;

function scratchBlockCommentTest_setUp() {
  workspace = new Blockly.Workspace();
  // Mock the resizeContents function on the workspace
  workspace.resizeContents = function () {};

  var BLOCK_TYPE = 'test_json_minimal';

  Blockly.defineBlocksWithJsonArray([{
    "type": BLOCK_TYPE
  }]);

  block = new Blockly.BlockSvg(workspace, BLOCK_TYPE);

  // Mock createIcon function since it is not necessary for these tests
  Blockly.ScratchBlockComment.prototype.createIcon = function () {};
}

function scratchBlockCommentTest_tearDown() {
  workspace.dispose();
  block.dispose();

  // Restore original createIcon function
  Blockly.ScratchBlockComment.prototype.createIcon = originalCreateIcon;
}

test('blockWithNoBlockComments', () => {
  scratchBlockCommentTest_setUp();
  try {
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'Workspace has a block.');
    assert.strictEqual(workspace.getTopComments(false).length, 0, 'Workspace does not have a comment.');
    assert.strictEqual(block.comment, null, 'Block does not have a comment');
    assert.strictEqual(block.getCommentText(), '', 'Block does not have comment text');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('createBlockCommentMinimalArguments', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(block, 'Some comment text');
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'Workspace has a block.');
    assert.strictEqual(workspace.getTopComments(false).length, 1, 'Workspace has a comment.');
    assert.strictEqual(comment.workspace, workspace, 'Comment knows about workspace.');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('createBlockCommentAllArguments', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(block, 'Some comment text', 'aMockComment', 10, 20, true);
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'Workspace has a block.');
    assert.strictEqual(workspace.getTopComments(false).length, 1, 'Workspace has a comment.');
    assert.strictEqual(comment.workspace, workspace, 'Comment knows about workspace.');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('addCommentToBlock', () => {
  scratchBlockCommentTest_setUp();
  try {
    block.setCommentText('Some comment text', 'aMockComment');
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'Workspace has a block.');
    assert.strictEqual(workspace.getTopComments(false).length, 1, 'Workspace has a comment.');
    assert.notStrictEqual(block.comment, null, 'Block has a comment');
    assert.strictEqual(block.getCommentText(), 'Some comment text', 'Block has comment text');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('blockCommentXYWhenPositionProvided', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(block, 'Some comment text', 'aMockComment', 10, 20);
    var commentXY = comment.getXY();
    var commentX = commentXY.x;
    var commentY = commentXY.y;
    assert.strictEqual(typeof commentX, 'number', 'Comment x position is type number');
    assert.strictEqual(typeof commentY, 'number', 'Comment y position is type number');

    assert.strictEqual(commentX, 10, 'Comment x position is what was provided');
    assert.strictEqual(commentY, 20, 'Comment y position is what was provided');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('blockCommentXYWhenPositionNotProvided', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(
        block, 'Some comment text', 'aMockComment');
    var commentXY = comment.getXY();
    var commentX = commentXY.x;
    var commentY = commentXY.y;

    console.log("COMMENT X: " + commentX);
    console.log("COMMENT Y: " + commentY);

    assert.strictEqual(typeof commentX, 'number', 'Comment x position is type number');
    assert.strictEqual(typeof commentY, 'number', 'Comment y position is type number');

    assert.isFalse(isNaN(commentX), 'Comment x position is not NaN');
    assert.isFalse(isNaN(commentY), 'Comment y position is not NaN');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('blockCommentXYNaNPositionProvided', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(
        block, 'Some comment text', 'aMockComment', NaN, NaN);
    var commentXY = comment.getXY();
    var commentX = commentXY.x;
    var commentY = commentXY.y;

    assert.strictEqual(typeof commentX, 'number', 'Comment x position is type number');
    assert.strictEqual(typeof commentY, 'number', 'Comment y position is type number');

    assert.isFalse(isNaN(commentX), 'Comment x position is not NaN');
    assert.isFalse(isNaN(commentY), 'Comment y position is not NaN');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});

test('blockCommentXYNullPositionProvided', () => {
  scratchBlockCommentTest_setUp();
  try {
    var comment = new Blockly.ScratchBlockComment(
        block, 'Some comment text', 'aMockComment', null, null);
    var commentXY = comment.getXY();
    var commentX = commentXY.x;
    var commentY = commentXY.y;

    assert.strictEqual(typeof commentX, 'number', 'Comment x position is type number');
    assert.strictEqual(typeof commentY, 'number', 'Comment y position is type number');

    assert.isFalse(isNaN(commentX), 'Comment x position is not NaN');
    assert.isFalse(isNaN(commentY), 'Comment y position is not NaN');
  } finally {
    scratchBlockCommentTest_tearDown();
  }
});
