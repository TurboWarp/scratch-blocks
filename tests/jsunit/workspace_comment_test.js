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

var workspace;

function workspaceCommentTest_setUp() {
  workspace = new Blockly.Workspace();
}

function workspaceCommentTest_tearDown() {
  workspace.dispose();
}

test('noWorkspaceComments', () => {
  workspaceCommentTest_setUp();
  try {
    assert.strictEqual(workspace.getTopComments(true).length, 0, 'Empty workspace: no comments (1).');
    assert.strictEqual(workspace.getTopComments(false).length, 0, 'Empty workspace: no comments (2).');
    workspace.clear();
    assert.strictEqual(workspace.getTopComments(true).length, 0, 'Empty workspace: no comments (3).');
    assert.strictEqual(workspace.getTopComments(false).length, 0, 'Empty workspace: no comments (4).');
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('oneWorkspaceComment', () => {
  workspaceCommentTest_setUp();
  try {
    var comment = new Blockly.WorkspaceComment(workspace, 'comment text', 0, 0, false, 'comment id');
    assert.strictEqual(workspace.getTopComments(true).length, 1, 'One comment on workspace (1).');
    assert.strictEqual(workspace.getTopComments(false).length, 1, 'One comment on workspace  (2).');
    assert.strictEqual(workspace.commentDB_['comment id'], comment, 'Comment db contains this comment.');
    workspace.clear();
    assert.strictEqual(workspace.getTopComments(true).length, 0, 'Cleared workspace: no comments (3).');
    assert.strictEqual(workspace.getTopComments(false).length, 0, 'Cleared workspace: no comments (4).');
    assert.isFalse('comment id' in workspace.commentDB_, 'Comment DB does not contain this comment.');
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('getWorkspaceCommentById', () => {
  workspaceCommentTest_setUp();
  try {
    var comment = new Blockly.WorkspaceComment(workspace, 'comment text', 0, 0, false, 'comment id');
    assert.strictEqual(workspace.getCommentById('comment id'), comment, 'Getting a comment by id.');
    assert.strictEqual(workspace.getCommentById('not a comment'), null, 'No comment found.');
    comment.dispose();
    assert.strictEqual(workspace.getCommentById('comment id'), null, 'Can\'t find the comment.');
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('disposeWsCommentTwice', () => {
  workspaceCommentTest_setUp();
  try {
    var comment = new Blockly.WorkspaceComment(workspace, 'comment text', 0, 0, false, 'comment id');
    comment.dispose();
    // Nothing should go wrong the second time dispose is called.
    comment.dispose();
  }finally {
    workspaceCommentTest_tearDown();
  }
});

test('wsCommentHeightWidth', () => {
  workspaceCommentTest_setUp();
  try {
    var comment =
        new Blockly.WorkspaceComment(workspace, 'comment text', 10, 20, false, 'comment id');
    assert.strictEqual(comment.getWidth(), 20, 'Initial width');
    assert.strictEqual(comment.getHeight(), 10, 'Initial height');

    comment.setWidth(30);
    assert.strictEqual(comment.getWidth(), 30, 'New width should be different');
    assert.strictEqual(comment.getHeight(), 10, 'New height should not be different');

    comment.setHeight(40);
    assert.strictEqual(comment.getWidth(), 30, 'New width should not be different');
    assert.strictEqual(comment.getHeight(), 40, 'New height should be different');
    comment.dispose();
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('wsCommentXY', () => {
  workspaceCommentTest_setUp();
  try {
    var comment =
        new Blockly.WorkspaceComment(workspace, 'comment text', 10, 20, false, 'comment id');
    var xy = comment.getXY();
    assert.strictEqual(xy.x, 0, 'Initial X position');
    assert.strictEqual(xy.y, 0, 'Initial Y position');

    comment.moveBy(10, 100);
    xy = comment.getXY();
    assert.strictEqual(xy.x, 10, 'New X position');
    assert.strictEqual(xy.y, 100, 'New Y position');
    comment.dispose();
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('wsCommentText', () => {
  workspaceCommentTest_setUp();

  Blockly.Events.fire = temporary_fireEvent;
  temporary_fireEvent.firedEvents_ = [];
  try {
    var comment =
        new Blockly.WorkspaceComment(workspace, 'comment text', 10, 20, false, 'comment id');
    assert.strictEqual(comment.getText(), 'comment text', 'Check comment text');
    assert.strictEqual(workspace.undoStack_.length, 1, 'Workspace undo stack has one event');

    comment.setText('comment text');
    assert.strictEqual(comment.getText(), 'comment text', 'Comment text has not changed');
    // Setting the text to the old value does not fire an event.
    assert.strictEqual(workspace.undoStack_.length, 1, 'Workspace undo stack has one event');

    comment.setText('new comment text');
    assert.strictEqual(comment.getText(), 'new comment text', 'Comment text has changed');
    assert.strictEqual(workspace.undoStack_.length, 2, 'Workspace undo stack has two events');
    comment.dispose();
  } finally {
    workspaceCommentTest_tearDown();
    Blockly.Events.fire = savedFireFunc;
  }
});

test('workspaceCommentMinimized', () => {
  workspaceCommentTest_setUp();
  try {
    var comment = new Blockly.WorkspaceComment(workspace, 'comment text', 0, 0, true, 'comment id');
    assert.strictEqual(comment.isMinimized(), true, 'Comment is minimized');
  } finally {
    workspaceCommentTest_tearDown();
  }
});

test('workspaceCommentMinimizedFromXml', () => {
  workspaceCommentTest_setUp();
  try {
    var comment = new Blockly.WorkspaceComment(workspace, 'comment text', 0, 0, true, 'comment id');
    var commentXml = comment.toXml();
    var xml = document.createElement('xml');
    xml.appendChild(commentXml);
    comment.dispose();
    assert.strictEqual(workspace.getCommentById('comment id'), null, 'Comment is no longer on workspace');
    Blockly.Xml.domToWorkspace(xml, workspace);
    var importedComment = workspace.getCommentById('comment id');
    assert.notStrictEqual(importedComment, null, 'Comment loaded from xml is on workspace')
    assert.strictEqual(importedComment.isMinimized(), true, 'Imported comment is minimized');
  } finally {
    workspaceCommentTest_tearDown();
  }
});
