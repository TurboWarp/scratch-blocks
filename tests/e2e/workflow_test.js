'use strict';

/**
 * End-to-end workflows: everything goes through synthetic mouse and keyboard
 * events on an injected workspace with the default toolbox.
 */
suite('Workflows', function() {
  var workspace;
  var alerts;

  setup(function() {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
    E2E.flushEvents();
    workspace.clearUndo();
    alerts = E2E.stubAlert();
  });

  teardown(function() {
    alerts.restore();
    E2E.dispose(workspace);
    workspace = null;
  });

  /** Top-level blocks other than the anchors. */
  function userTopBlocks() {
    return workspace.getTopBlocks(true).filter(function(b) {
      return b.type !== 'motion_xposition';
    });
  }

  function key(keyCode, opt_init) {
    var event = new KeyboardEvent('keydown', Object.assign({
      bubbles: true,
      cancelable: true,
      keyCode: keyCode,
      ctrlKey: true
    }, opt_init || {}));
    // keyCode isn't settable through the constructor in all browsers.
    Object.defineProperty(event, 'keyCode', {value: keyCode});
    document.dispatchEvent(event);
  }

  async function undo() {
    E2E.flushEvents();
    workspace.undo(false);
    await E2E.wait(10);
  }

  async function redo() {
    E2E.flushEvents();
    workspace.undo(true);
    await E2E.wait(10);
  }

  /** Drag a block type out of the flyout to a screen point. */
  async function dragFromFlyout(category, type, point) {
    await E2E.selectCategory(workspace, category);
    var flyoutBlock = E2E.flyoutBlock(workspace, type);
    var before = workspace.getAllBlocks().slice();
    await E2E.dragBlockTo(flyoutBlock, point.x, point.y);
    var created = workspace.getTopBlocks(false).concat(workspace.getAllBlocks())
        .filter(function(b) {
          return before.indexOf(b) === -1 && b.type === type;
        });
    assert.isAtLeast(created.length, 1, type + ' should be created from the flyout');
    return created[0];
  }

  test('drag a block from the flyout onto the workspace, undo, redo', async function() {
    var events = E2E.recordEvents(workspace);
    var target = E2E.workspaceCenter(workspace);
    var block = await dragFromFlyout('Motion', 'motion_movesteps', target);
    E2E.flushEvents();
    events.stop();

    assert.strictEqual(block.workspace, workspace);
    assert.isNull(block.getParent());
    var shadow = block.getInputTargetBlock('STEPS');
    assert.isTrue(shadow.isShadow());
    assert.strictEqual(shadow.getFieldValue('NUM'), '10');

    // Dropped where the mouse let go.
    var grab = E2E.grabPointOf(block);
    assert.approximately(grab.x, target.x, 2);
    assert.approximately(grab.y, target.y, 2);

    // Create and move come in one undo group.
    var creates = events.ofType(Blockly.Events.CREATE);
    var moves = events.ofType(Blockly.Events.MOVE);
    assert.strictEqual(creates.length, 1);
    assert.isAtLeast(moves.length, 1);
    assert.isOk(creates[0].group);
    assert.strictEqual(moves[moves.length - 1].group, creates[0].group);

    await undo();
    assert.isNull(workspace.getBlockById(block.id), 'undo removes the whole drag');
    assert.lengthOf(userTopBlocks(), 0);
    await redo();
    var restored = workspace.getBlockById(block.id);
    assert.isOk(restored, 'redo brings it back');
    assert.approximately(E2E.grabPointOf(restored).y, target.y, 2);
  });

  test('clicking a flyout block does not create a workspace block', async function() {
    await E2E.selectCategory(workspace, 'Motion');
    var flyoutBlock = E2E.flyoutBlock(workspace, 'motion_movesteps');
    var events = E2E.recordEvents(workspace.getFlyout().getWorkspace());
    E2E.click(flyoutBlock.svgPath_, E2E.grabPointOf(flyoutBlock));
    E2E.flushEvents();
    events.stop();
    assert.lengthOf(userTopBlocks(), 0);
    var stackClicks = events.filter(function(e) {
      return e.type === Blockly.Events.UI && e.element === 'stackclick';
    });
    assert.lengthOf(stackClicks, 1, 'flyout click runs the block');
  });

  test('snap a block from the flyout under a hat block', async function() {
    var hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    var block = await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    assert.strictEqual(hat.getNextBlock(), block);
    assert.strictEqual(block.getRootBlock(), hat);
    await undo();
    assert.isNull(hat.getNextBlock());
  });

  test('insert a block into the middle of a stack', async function() {
    var a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    var c = E2E.makeBlock(workspace, 'motion_turnright', 150, 400);
    a.nextConnection.connect(c.previousConnection);
    var b = await dragFromFlyout('Looks', 'looks_nextcostume', E2E.pointBelow(a));
    assert.strictEqual(a.getNextBlock(), b);
    assert.strictEqual(b.getNextBlock(), c);
  });

  test('drop a reporter in an input, then drag it out to restore the shadow', async function() {
    var move = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    var shadow = move.getInputTargetBlock('STEPS');
    shadow.setFieldValue('42', 'NUM');
    var shadowRect = shadow.svgPath_.getBoundingClientRect();
    var inset = 6 * workspace.scale;
    var target = {
      x: E2E.RTL ? shadowRect.right - inset : shadowRect.left + inset,
      y: shadowRect.top + inset
    };
    var reporter = await dragFromFlyout('Operators', 'operator_add', target);
    assert.strictEqual(move.getInputTargetBlock('STEPS'), reporter);

    await E2E.dragBlock(reporter, 0, 200);
    assert.isNull(reporter.getParent(), 'reporter dragged out');
    var restored = move.getInputTargetBlock('STEPS');
    assert.isTrue(restored.isShadow());
    assert.strictEqual(restored.getFieldValue('NUM'), '42', 'shadow keeps its value');
  });

  test('dragging from the middle of a stack takes the blocks below it', async function() {
    var a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    var b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    var c = E2E.makeBlock(workspace, 'looks_say', 150, 450);
    a.nextConnection.connect(b.previousConnection);
    b.nextConnection.connect(c.previousConnection);

    await E2E.dragBlock(b, E2E.RTL ? -250 : 250, 100);
    assert.isNull(a.getNextBlock());
    assert.isNull(b.getParent());
    assert.strictEqual(b.getNextBlock(), c);

    await undo();
    assert.strictEqual(a.getNextBlock(), b);
    assert.strictEqual(b.getNextBlock(), c);
  });

  test('undoing a drag of a top-level stack puts it back where it was', async function() {
    var a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    E2E.flushEvents();
    workspace.clearUndo();
    var start = a.getRelativeToSurfaceXY();
    await E2E.dragBlock(a, E2E.RTL ? -120 : 120, 80);
    assert.notEqual(a.getRelativeToSurfaceXY().y, start.y, 'block moved');
    await undo();
    var after = a.getRelativeToSurfaceXY();
    assert.approximately(after.x, start.x, 1, 'x restored');
    assert.approximately(after.y, start.y, 1, 'y restored');
    await redo();
    await undo();
    after = a.getRelativeToSurfaceXY();
    assert.approximately(after.x, start.x, 1, 'x restored after redo + undo');
  });

  test('drop a stack on the toolbox to delete it, undo restores it with the same IDs', async function() {
    var a = E2E.makeBlock(workspace, 'control_repeat', 150, 150);
    var b = E2E.makeBlock(workspace, 'looks_say', 150, 400);
    a.getInput('SUBSTACK').connection.connect(b.previousConnection);
    E2E.flushEvents();
    var before = E2E.toXmlText(workspace);
    var ids = E2E.allIds(workspace).sort();

    var flyoutRect = workspace.getFlyout().svgGroup_.getBoundingClientRect();
    await E2E.dragBlockTo(a, flyoutRect.left + flyoutRect.width / 2,
        flyoutRect.top + flyoutRect.height / 2);
    assert.isNull(workspace.getBlockById(a.id), 'deleted');
    assert.isNull(workspace.getBlockById(b.id), 'children deleted too');

    await undo();
    assert.deepEqual(E2E.allIds(workspace).sort(), ids);
    assert.strictEqual(E2E.toXmlText(workspace), before);
  });

  test('keyboard copy and paste makes an identical stack with fresh IDs', async function() {
    var a = E2E.makeBlock(workspace, 'control_repeat', 150, 150);
    var b = E2E.makeBlock(workspace, 'looks_say', 150, 400);
    a.getInput('SUBSTACK').connection.connect(b.previousConnection);
    b.getInputTargetBlock('MESSAGE').setFieldValue('copied', 'TEXT');
    a.select();

    key(67); // ctrl+c
    key(86); // ctrl+v
    var tops = userTopBlocks();
    assert.lengthOf(tops, 2);
    var pasted = tops[0] === a ? tops[1] : tops[0];
    assert.strictEqual(pasted.type, 'control_repeat');
    var pastedSay = pasted.getInputTargetBlock('SUBSTACK');
    assert.strictEqual(pastedSay.getInputTargetBlock('MESSAGE').getFieldValue('TEXT'), 'copied');
    E2E.assertUniqueIds(E2E.allIds(workspace));
    assert.strictEqual(Blockly.selected, pasted, 'paste selects the new stack');

    // Pasting again makes yet another copy with its own IDs, offset so it
    // doesn't sit on top of the first.
    E2E.flushEvents();
    key(86);
    assert.lengthOf(userTopBlocks(), 3);
    E2E.assertUniqueIds(E2E.allIds(workspace));
    var positions = userTopBlocks().map(function(block) {
      var xy = block.getRelativeToSurfaceXY();
      return Math.round(xy.x) + ',' + Math.round(xy.y);
    });
    E2E.assertUniqueIds(positions, 'pasted stacks should not overlap exactly');

    await undo();
    assert.lengthOf(userTopBlocks(), 2, 'undo removes one paste');
  });

  test('ctrl+z and ctrl+y undo and redo', async function() {
    var hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    workspace.clearUndo();
    await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    assert.isOk(hat.getNextBlock());
    E2E.flushEvents();
    key(90);
    await E2E.wait(10);
    assert.isNull(hat.getNextBlock());
    key(89);
    await E2E.wait(10);
    assert.isOk(hat.getNextBlock());
    key(90);
    await E2E.wait(10);
    key(90, {shiftKey: true});
    await E2E.wait(10);
    assert.isOk(hat.getNextBlock(), 'ctrl+shift+z redoes');
  });

  test('delete key removes the selected block and heals the stack', async function() {
    var a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    var b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    var c = E2E.makeBlock(workspace, 'looks_say', 150, 450);
    a.nextConnection.connect(b.previousConnection);
    b.nextConnection.connect(c.previousConnection);
    b.select();
    key(46, {ctrlKey: false});
    assert.isNull(workspace.getBlockById(b.id));
    assert.strictEqual(a.getNextBlock(), c, 'stack heals around the deleted block');
  });

  test('a long series of edits undoes back to the start and redoes to the end', async function() {
    var hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    workspace.clearUndo();
    var start = E2E.toXmlText(workspace);

    var move = await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    var say = await dragFromFlyout('Looks', 'looks_nextcostume', E2E.pointBelow(move));
    var shadowRect = move.getInputTargetBlock('STEPS').svgPath_.getBoundingClientRect();
    var inset = 6 * workspace.scale;
    await dragFromFlyout('Operators', 'operator_add', {
      x: E2E.RTL ? shadowRect.right - inset : shadowRect.left + inset,
      y: shadowRect.top + inset
    });
    await E2E.dragBlock(say, E2E.RTL ? -200 : 200, 200);
    await E2E.dragBlock(hat, 0, 50);
    var end = E2E.toXmlText(workspace);
    assert.notEqual(start, end);

    for (var i = 0; i < 20 && workspace.undoStack_.length; i++) {
      await undo();
    }
    assert.strictEqual(E2E.toXmlText(workspace), start, 'back at the start');
    for (var j = 0; j < 20 && workspace.redoStack_.length; j++) {
      await redo();
    }
    assert.strictEqual(E2E.toXmlText(workspace), end, 'back at the end');
  });

  test('clicking a block in a stack fires stackclick for the top block', function() {
    var a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    var b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    a.nextConnection.connect(b.previousConnection);
    var events = E2E.recordEvents(workspace);
    E2E.click(b.svgPath_, E2E.grabPointOf(b));
    E2E.flushEvents();
    events.stop();
    var uiEvents = events.ofType(Blockly.Events.UI);
    var stackClicks = uiEvents.filter(function(e) {
      return e.element === 'stackclick';
    });
    assert.lengthOf(stackClicks, 1);
    assert.strictEqual(stackClicks[0].blockId, a.id);
    assert.strictEqual(Blockly.selected, b);
  });

  test('dragging the workspace background scrolls it', async function() {
    var before = {x: workspace.scrollX, y: workspace.scrollY};
    await E2E.drag(workspace.svgBackground_, E2E.workspaceCenter(workspace), -100, -80);
    assert.approximately(workspace.scrollX - before.x, -100, 1);
    assert.approximately(workspace.scrollY - before.y, -80, 1);
  });

  test('variables: create, use from the flyout, rename, delete, undo', async function() {
    var variable = workspace.createVariable('score', '', 'score-id');
    var hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    var set = await dragFromFlyout('Variables', 'data_setvariableto', E2E.pointBelow(hat));
    assert.strictEqual(set.getField('VARIABLE').getValue(), variable.getId());
    assert.strictEqual(set.getField('VARIABLE').getText(), 'score');

    workspace.renameVariableById(variable.getId(), 'points');
    assert.strictEqual(set.getField('VARIABLE').getText(), 'points');

    workspace.clearUndo();
    workspace.deleteVariableById(variable.getId());
    assert.isNull(workspace.getVariableById(variable.getId()));
    assert.isNull(workspace.getBlockById(set.id), 'uses are deleted');
    assert.isNull(hat.getNextBlock());

    await undo();
    assert.isOk(workspace.getVariableById(variable.getId()), 'undo restores the variable');
    var restored = workspace.getBlockById(set.id);
    assert.isOk(restored, 'undo restores the use');
    assert.strictEqual(hat.getNextBlock(), restored);
  });

  suite('procedures', function() {
    function procXml(name, defId, callId) {
      var mutation = '<mutation proccode="' + name + ' %s" argumentids="[&quot;' + name + '-arg&quot;]"' +
          ' argumentnames="[&quot;x&quot;]" argumentdefaults="[&quot;&quot;]" warp="false"></mutation>';
      var def = '<block type="procedures_definition" id="' + defId + '" x="150" y="150">' +
          '<statement name="custom_block"><shadow type="procedures_prototype" id="' + defId + '-proto">' +
          mutation +
          '<value name="' + name + '-arg"><shadow type="argument_reporter_string_number" id="' + defId + '-argrep">' +
          '<field name="VALUE">x</field></shadow></value>' +
          '</shadow></statement></block>';
      var call = callId ? '<block type="procedures_call" id="' + callId + '" x="150" y="400">' +
          '<mutation proccode="' + name + ' %s" argumentids="[&quot;' + name + '-arg&quot;]" warp="false"></mutation>' +
          '<value name="' + name + '-arg"><shadow type="text"><field name="TEXT">hi</field></shadow></value>' +
          '</block>' : '';
      return def + call;
    }

    async function dragToToolbox(block) {
      var flyoutRect = workspace.getFlyout().svgGroup_.getBoundingClientRect();
      await E2E.dragBlockTo(block, flyoutRect.left + flyoutRect.width / 2,
          flyoutRect.top + flyoutRect.height / 2);
      // The used-procedure check runs on a timeout.
      await E2E.wait(20);
    }

    test('the flyout lists a call block for each definition', async function() {
      E2E.loadXml(workspace, '<xml>' + procXml('foo', 'foo-def') + '</xml>');
      // scratch-gui refreshes the toolbox after loading a project.
      workspace.refreshToolboxSelection_();
      await E2E.selectCategory(workspace, 'My Blocks');
      var calls = workspace.getFlyout().getWorkspace().getTopBlocks(false).filter(function(b) {
        return b.type === 'procedures_call';
      });
      assert.lengthOf(calls, 1);
      assert.strictEqual(calls[0].getProcCode(), 'foo %s');
    });

    test('deleting a used definition is refused and rolled back', async function() {
      E2E.loadXml(workspace, '<xml>' + procXml('foo', 'foo-def', 'foo-call') + '</xml>');
      E2E.flushEvents();
      workspace.clearUndo();
      var before = E2E.toXmlText(workspace);
      await dragToToolbox(workspace.getBlockById('foo-def'));
      assert.deepEqual(alerts, [Blockly.Msg.PROCEDURE_USED]);
      assert.isOk(workspace.getBlockById('foo-def'), 'definition restored');
      assert.strictEqual(E2E.toXmlText(workspace), before);
    });

    test('deleting an unused definition works even if another call is orphaned', async function() {
      // A call with no definition at all (e.g. from a broken project) must not
      // make every definition undeletable.
      E2E.loadXml(workspace, '<xml>' + procXml('bar', 'bar-def') + procXml('orphan', 'orphan-def', 'orphan-call') + '</xml>');
      workspace.getBlockById('orphan-def').dispose();
      assert.isOk(workspace.getBlockById('orphan-call'));
      await dragToToolbox(workspace.getBlockById('bar-def'));
      assert.deepEqual(alerts, []);
      assert.isNull(workspace.getBlockById('bar-def'), 'unused definition deleted');
    });

    test('a definition that only calls itself can be deleted', async function() {
      E2E.loadXml(workspace, '<xml>' + procXml('rec', 'rec-def') + '</xml>');
      var def = workspace.getBlockById('rec-def');
      var callDom = Blockly.Xml.textToDom('<xml><block type="procedures_call" id="rec-call">' +
          '<mutation proccode="rec %s" argumentids="[&quot;rec-arg&quot;]" warp="false"></mutation></block></xml>').firstChild;
      var call = Blockly.Xml.domToBlock(callDom, workspace);
      def.nextConnection.connect(call.previousConnection);
      await dragToToolbox(def);
      assert.deepEqual(alerts, []);
      assert.isNull(workspace.getBlockById('rec-def'));
      assert.isNull(workspace.getBlockById('rec-call'));
    });
  });

  test('project XML survives a load/save round trip into a fresh workspace', function() {
    var xml = '<xml xmlns="http://www.w3.org/1999/xhtml">' +
        '<variables>' +
        '<variable type="" id="v1" islocal="false" iscloud="false">my variable</variable>' +
        '<variable type="list" id="l1" islocal="true" iscloud="false">my list</variable>' +
        '<variable type="broadcast_msg" id="b1" islocal="false" iscloud="false">message1</variable>' +
        '</variables>' +
        '<block type="event_whenflagclicked" id="hat" x="10" y="20">' +
        '<next><block type="data_setvariableto" id="set">' +
        '<field name="VARIABLE" id="v1" variabletype="">my variable</field>' +
        '<value name="VALUE"><shadow type="text" id="set-v"><field name="TEXT">0</field></shadow></value>' +
        '<next><block type="control_forever" id="forever">' +
        '<statement name="SUBSTACK"><block type="data_addtolist" id="add">' +
        '<field name="LIST" id="l1" variabletype="list">my list</field>' +
        '<value name="ITEM"><shadow type="text" id="add-v"><field name="TEXT">thing</field></shadow>' +
        '<block type="operator_add" id="op"><value name="NUM1"><shadow type="math_number" id="n1"><field name="NUM">1</field></shadow></value>' +
        '<value name="NUM2"><shadow type="math_number" id="n2"><field name="NUM">2</field></shadow></value></block></value>' +
        '</block></statement></block></next></block></next></block>' +
        '<comment id="wc" x="300" y="300" w="200" h="100" pinned="false" minimized="false">a note</comment>' +
        '</xml>';
    workspace.clear();
    E2E.loadXml(workspace, xml);
    var saved = E2E.toXmlText(workspace);

    var div = document.createElement('div');
    div.style.cssText = 'position: fixed; left: 0; top: 620px; width: 600px; height: 300px;';
    document.body.appendChild(div);
    var other = Blockly.inject(div, {media: '../../media/', rtl: E2E.RTL});
    try {
      Blockly.Xml.domToWorkspace(Blockly.Xml.textToDom(saved), other);
      assert.strictEqual(E2E.toXmlText(other), saved);
      assert.strictEqual(other.getBlockById('op').getParent().id, 'add');
      // The shadow under the reporter isn't a block, but must be kept.
      assert.isNull(other.getBlockById('add-v'));
      assert.include(E2E.toXmlText(other), 'id="add-v"');
      assert.strictEqual(other.getVariableById('l1').type, 'list');
      assert.strictEqual(other.getTopComments(false).length, 1);
    } finally {
      E2E.dispose(other);
      document.body.removeChild(div);
    }
  });
});
