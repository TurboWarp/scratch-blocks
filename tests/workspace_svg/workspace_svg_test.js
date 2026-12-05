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

function helper_createWorkspaceWithToolbox() {
  var toolbox = document.getElementById('toolbox-categories');
  return Blockly.inject('blocklyDiv', {toolbox: toolbox});
}

test('createWorkspace', () => {
  var workspace = helper_createWorkspaceWithToolbox();
  workspace.dispose();
});

test('emptyWorkspace', () => {
  var workspace = helper_createWorkspaceWithToolbox();
  try {
    assert.strictEqual(workspace.getTopBlocks(true).length, 0, 'Empty workspace (1).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 0, 'Empty workspace (2).');
    assert.strictEqual(workspace.getAllBlocks().length, 0, 'Empty workspace (3).');
    workspace.clear();
    assert.strictEqual(workspace.getTopBlocks(true).length, 0, 'Empty workspace (4).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 0, 'Empty workspace (5).');
    assert.strictEqual(workspace.getAllBlocks().length, 0, 'Empty workspace (6).');
  } finally {
    workspace.dispose();
  }
});

test('flatWorkspace', () => {
  var workspace = helper_createWorkspaceWithToolbox();
  var blockA, blockB;
  try {
    blockA = workspace.newBlock('');
    assert.strictEqual(workspace.getTopBlocks(true).length, 1, 'One block workspace (1).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'One block workspace (2).');
    assert.strictEqual(workspace.getAllBlocks().length, 1, 'One block workspace (3).');
    blockB = workspace.newBlock('');
    assert.strictEqual(workspace.getTopBlocks(true).length, 2, 'Two block workspace (1).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 2, 'Two block workspace (2).');
    assert.strictEqual(workspace.getAllBlocks().length, 2, 'Two block workspace (3).');
    blockA.dispose();
    assert.strictEqual(workspace.getTopBlocks(true).length, 1, 'One block workspace (4).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 1, 'One block workspace (5).');
    assert.strictEqual(workspace.getAllBlocks().length, 1, 'One block workspace (6).');
    workspace.clear();
    assert.strictEqual(workspace.getTopBlocks(true).length, 0, 'Cleared workspace (1).');
    assert.strictEqual(workspace.getTopBlocks(false).length, 0, 'Cleared workspace (2).');
    assert.strictEqual(workspace.getAllBlocks().length, 0, 'Cleared workspace (3).');
  } finally {
    blockB && blockB.dispose();
    blockA && blockA.dispose();
    workspace.dispose();
  }
});

/** Tests the alignment of appendDomToWorkspace with WorkspaceSvg. */
test('appendDomToWorkspace', () => {
  var workspace = helper_createWorkspaceWithToolbox();
  try {
    var dom = Blockly.Xml.textToDom(
      '<xml xmlns="http://www.w3.org/1999/xhtml">' +
      '  <block type="looks_show" inline="true" x="21" y="23">' +
      '  </block>' +
      '</xml>');
    Blockly.Xml.appendDomToWorkspace(dom, workspace);
    assert.strictEqual(workspace.getAllBlocks().length, 1, 'Block count');
    Blockly.Xml.appendDomToWorkspace(dom, workspace);
    assert.strictEqual(workspace.getAllBlocks().length, 2, 'Block count');
    var blocks =  workspace.getAllBlocks();
    assert.strictEqual(blocks[0].getRelativeToSurfaceXY().x, 21, 'Block 1 position x');
    assert.strictEqual(blocks[0].getRelativeToSurfaceXY().y, 23, 'Block 1 position y');
    assert.strictEqual(blocks[1].getRelativeToSurfaceXY().x, 21, 'Block 2 position x');
    assert.strictEqual(blocks[1].getRelativeToSurfaceXY().y, 23 + blocks[0].getHeightWidth().height + Blockly.BlockSvg.SEP_SPACE_Y, 'Block 2 position y');
  } finally {
    workspace.dispose();
  }
});

test('addNewVariableRefreshToolbox', () => {
  var workspace = helper_createWorkspaceWithToolbox();

  var mockControl = new MockControl();
  mockControl.mockMethod(Blockly.WorkspaceSvg.prototype,
      'refreshToolboxSelection_', [{args: [], returns: undefined}]);
  try {
    workspace.createVariable('name1', 'type1', 'id1');
    mockControl.verifyAll();
  } finally {
    mockControl.restoreAll();
    workspace.dispose();
  }
});

test('addDuplicateVariableDoNotRefreshToolbox', () => {
  var workspace = helper_createWorkspaceWithToolbox();
  
  var mockControl = new MockControl();
  mockControl.mockMethod(Blockly.WorkspaceSvg.prototype,
      'refreshToolboxSelection_', [{args: [], returns: undefined}]);
  try {
    // Create same variable twice. The first should refresh the toolbox,
    // the second should not.
    workspace.createVariable('name1', 'type1', 'id1');
    workspace.createVariable('name1', 'type1', 'id1');

    mockControl.verifyAll();
  } finally {
    mockControl.restoreAll();
    workspace.dispose();
  }
});
