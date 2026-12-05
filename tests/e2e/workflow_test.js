'use strict';

suite('Workflows', () => {
  let workspace;
  let alerts;

  setup(() => {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
    E2E.flushEvents();
    workspace.clearUndo();
    alerts = E2E.stubAlert();
  });

  teardown(() => {
    alerts.restore();
    E2E.dispose(workspace);
    workspace = null;
  });

  const userTopBlocks = () =>
    workspace.getTopBlocks(true).filter(b => b.type !== 'motion_xposition');

  const key = (keyCode, init = {}) => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      keyCode,
      ctrlKey: true,
      ...init
    });
    // keyCode isn't settable through the constructor in all browsers.
    Object.defineProperty(event, 'keyCode', {value: keyCode});
    document.dispatchEvent(event);
  };

  const undo = () => {
    E2E.flushEvents();
    workspace.undo(false);
    E2E.runTimers();
  };

  const redo = () => {
    E2E.flushEvents();
    workspace.undo(true);
    E2E.runTimers();
  };

  const pointInside = block => {
    const rect = block.svgPath_.getBoundingClientRect();
    const inset = 6 * workspace.scale;
    return {x: E2E.RTL ? rect.right - inset : rect.left + inset, y: rect.top + inset};
  };

  const dragFromFlyout = async (category, type, point) => {
    await E2E.selectCategory(workspace, category);
    const flyoutBlock = E2E.flyoutBlock(workspace, type);
    const before = new Set(workspace.getAllBlocks());
    await E2E.dragBlockTo(flyoutBlock, point.x, point.y);
    const created = workspace.getAllBlocks().filter(b => !before.has(b) && b.type === type);
    assert.isAtLeast(created.length, 1, `${type} should be created from the flyout`);
    return created[0];
  };

  test('drag a block from the flyout onto the workspace, undo, redo', async () => {
    const events = E2E.recordEvents(workspace);
    const target = E2E.workspaceCenter(workspace);
    const block = await dragFromFlyout('Motion', 'motion_movesteps', target);
    E2E.flushEvents();
    events.stop();

    assert.strictEqual(block.workspace, workspace);
    assert.isNull(block.getParent());
    const shadow = block.getInputTargetBlock('STEPS');
    assert.isTrue(shadow.isShadow());
    assert.strictEqual(shadow.getFieldValue('NUM'), '10');

    const grab = E2E.grabPointOf(block);
    assert.approximately(grab.x, target.x, 2, 'dropped where the mouse let go');
    assert.approximately(grab.y, target.y, 2, 'dropped where the mouse let go');

    const creates = events.ofType(Blockly.Events.CREATE);
    const moves = events.ofType(Blockly.Events.MOVE);
    assert.strictEqual(creates.length, 1);
    assert.isAtLeast(moves.length, 1);
    assert.isOk(creates[0].group);
    assert.strictEqual(moves.at(-1).group, creates[0].group, 'create and move are one undo step');

    undo();
    assert.isNull(workspace.getBlockById(block.id), 'undo removes the whole drag');
    assert.lengthOf(userTopBlocks(), 0);
    redo();
    const restored = workspace.getBlockById(block.id);
    assert.isOk(restored, 'redo brings it back');
    assert.approximately(E2E.grabPointOf(restored).y, target.y, 2);
  });

  test('clicking a flyout block does not create a workspace block', async () => {
    await E2E.selectCategory(workspace, 'Motion');
    const flyoutBlock = E2E.flyoutBlock(workspace, 'motion_movesteps');
    const events = E2E.recordEvents(workspace.getFlyout().getWorkspace());
    E2E.click(flyoutBlock.svgPath_, E2E.grabPointOf(flyoutBlock));
    E2E.flushEvents();
    events.stop();
    assert.lengthOf(userTopBlocks(), 0);
    const stackClicks = events.filter(e => e.type === Blockly.Events.UI && e.element === 'stackclick');
    assert.lengthOf(stackClicks, 1, 'flyout click runs the block');
  });

  test('snap a block from the flyout under a hat block', async () => {
    const hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    const block = await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    assert.strictEqual(hat.getNextBlock(), block);
    assert.strictEqual(block.getRootBlock(), hat);
    undo();
    assert.isNull(hat.getNextBlock());
  });

  test('insert a block into the middle of a stack', async () => {
    const a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    const c = E2E.makeBlock(workspace, 'motion_turnright', 150, 400);
    a.nextConnection.connect(c.previousConnection);
    const b = await dragFromFlyout('Looks', 'looks_nextcostume', E2E.pointBelow(a));
    assert.strictEqual(a.getNextBlock(), b);
    assert.strictEqual(b.getNextBlock(), c);
  });

  test('drop a reporter in an input, then drag it out to restore the shadow', async () => {
    const move = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    const shadow = move.getInputTargetBlock('STEPS');
    shadow.setFieldValue('42', 'NUM');
    const reporter = await dragFromFlyout('Operators', 'operator_add', pointInside(shadow));
    assert.strictEqual(move.getInputTargetBlock('STEPS'), reporter);

    await E2E.dragBlock(reporter, 0, 200);
    assert.isNull(reporter.getParent(), 'reporter dragged out');
    const restored = move.getInputTargetBlock('STEPS');
    assert.isTrue(restored.isShadow());
    assert.strictEqual(restored.getFieldValue('NUM'), '42', 'shadow keeps its value');
  });

  test('dragging from the middle of a stack takes the blocks below it', async () => {
    const a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    const b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    const c = E2E.makeBlock(workspace, 'looks_say', 150, 450);
    a.nextConnection.connect(b.previousConnection);
    b.nextConnection.connect(c.previousConnection);

    await E2E.dragBlock(b, E2E.RTL ? -250 : 250, 100);
    assert.isNull(a.getNextBlock());
    assert.isNull(b.getParent());
    assert.strictEqual(b.getNextBlock(), c);

    undo();
    assert.strictEqual(a.getNextBlock(), b);
    assert.strictEqual(b.getNextBlock(), c);
  });

  test('undoing a drag of a top-level stack puts it back where it was', async () => {
    const a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    E2E.flushEvents();
    workspace.clearUndo();
    const start = a.getRelativeToSurfaceXY();
    await E2E.dragBlock(a, E2E.RTL ? -120 : 120, 80);
    assert.notEqual(a.getRelativeToSurfaceXY().y, start.y, 'block moved');
    undo();
    let after = a.getRelativeToSurfaceXY();
    assert.approximately(after.x, start.x, 1, 'x restored');
    assert.approximately(after.y, start.y, 1, 'y restored');
    redo();
    undo();
    after = a.getRelativeToSurfaceXY();
    assert.approximately(after.x, start.x, 1, 'x restored after redo + undo');
  });

  test('drop a stack on the toolbox to delete it, undo restores it with the same IDs', async () => {
    const a = E2E.makeBlock(workspace, 'control_repeat', 150, 150);
    const b = E2E.makeBlock(workspace, 'looks_say', 150, 400);
    a.getInput('SUBSTACK').connection.connect(b.previousConnection);
    E2E.flushEvents();
    const before = E2E.toXmlText(workspace);
    const ids = E2E.allIds(workspace).sort();

    const flyout = E2E.centerOf(workspace.getFlyout().svgGroup_);
    await E2E.dragBlockTo(a, flyout.x, flyout.y);
    assert.isNull(workspace.getBlockById(a.id), 'deleted');
    assert.isNull(workspace.getBlockById(b.id), 'children deleted too');

    undo();
    assert.deepEqual(E2E.allIds(workspace).sort(), ids);
    assert.strictEqual(E2E.toXmlText(workspace), before);
  });

  test('keyboard copy and paste makes an identical stack with fresh IDs', () => {
    const a = E2E.makeBlock(workspace, 'control_repeat', 150, 150);
    const b = E2E.makeBlock(workspace, 'looks_say', 150, 400);
    a.getInput('SUBSTACK').connection.connect(b.previousConnection);
    b.getInputTargetBlock('MESSAGE').setFieldValue('copied', 'TEXT');
    a.select();

    key(67); // ctrl+c
    key(86); // ctrl+v
    const tops = userTopBlocks();
    assert.lengthOf(tops, 2);
    const pasted = tops.find(block => block !== a);
    assert.strictEqual(pasted.type, 'control_repeat');
    const pastedSay = pasted.getInputTargetBlock('SUBSTACK');
    assert.strictEqual(pastedSay.getInputTargetBlock('MESSAGE').getFieldValue('TEXT'), 'copied');
    E2E.assertUniqueIds(E2E.allIds(workspace));
    assert.strictEqual(Blockly.selected, pasted, 'paste selects the new stack');

    E2E.flushEvents();
    key(86);
    assert.lengthOf(userTopBlocks(), 3);
    E2E.assertUniqueIds(E2E.allIds(workspace));
    const positions = userTopBlocks().map(block => {
      const {x, y} = block.getRelativeToSurfaceXY();
      return `${Math.round(x)},${Math.round(y)}`;
    });
    E2E.assertUniqueIds(positions, 'pasted stacks should not overlap exactly');

    undo();
    assert.lengthOf(userTopBlocks(), 2, 'undo removes one paste');
  });

  test('ctrl+z and ctrl+y undo and redo', async () => {
    const hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    workspace.clearUndo();
    await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    assert.isOk(hat.getNextBlock());
    E2E.flushEvents();
    key(90);
    E2E.runTimers();
    assert.isNull(hat.getNextBlock());
    key(89);
    E2E.runTimers();
    assert.isOk(hat.getNextBlock());
    key(90);
    E2E.runTimers();
    key(90, {shiftKey: true});
    E2E.runTimers();
    assert.isOk(hat.getNextBlock(), 'ctrl+shift+z redoes');
  });

  test('delete key removes the selected block and heals the stack', () => {
    const a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    const b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    const c = E2E.makeBlock(workspace, 'looks_say', 150, 450);
    a.nextConnection.connect(b.previousConnection);
    b.nextConnection.connect(c.previousConnection);
    b.select();
    key(46, {ctrlKey: false});
    assert.isNull(workspace.getBlockById(b.id));
    assert.strictEqual(a.getNextBlock(), c, 'stack heals around the deleted block');
  });

  test('a long series of edits undoes back to the start and redoes to the end', async () => {
    const hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    workspace.clearUndo();
    const start = E2E.toXmlText(workspace);

    const move = await dragFromFlyout('Motion', 'motion_movesteps', E2E.pointBelow(hat));
    const next = await dragFromFlyout('Looks', 'looks_nextcostume', E2E.pointBelow(move));
    await dragFromFlyout('Operators', 'operator_add', pointInside(move.getInputTargetBlock('STEPS')));
    await E2E.dragBlock(next, E2E.RTL ? -200 : 200, 200);
    await E2E.dragBlock(hat, 0, 50);
    const end = E2E.toXmlText(workspace);
    assert.notEqual(start, end);

    for (let i = 0; i < 20 && workspace.undoStack_.length; i++) {
      undo();
    }
    assert.strictEqual(E2E.toXmlText(workspace), start, 'back at the start');
    for (let i = 0; i < 20 && workspace.redoStack_.length; i++) {
      redo();
    }
    assert.strictEqual(E2E.toXmlText(workspace), end, 'back at the end');
  });

  test('clicking a block in a stack fires stackclick for the top block', () => {
    const a = E2E.makeBlock(workspace, 'motion_movesteps', 150, 150);
    const b = E2E.makeBlock(workspace, 'motion_turnright', 150, 300);
    a.nextConnection.connect(b.previousConnection);
    const events = E2E.recordEvents(workspace);
    E2E.click(b.svgPath_, E2E.grabPointOf(b));
    E2E.flushEvents();
    events.stop();
    const stackClicks = events.ofType(Blockly.Events.UI).filter(e => e.element === 'stackclick');
    assert.lengthOf(stackClicks, 1);
    assert.strictEqual(stackClicks[0].blockId, a.id);
    assert.strictEqual(Blockly.selected, b);
  });

  test('dragging the workspace background scrolls it', async () => {
    const before = {x: workspace.scrollX, y: workspace.scrollY};
    await E2E.drag(workspace.svgBackground_, E2E.workspaceCenter(workspace), -100, -80);
    assert.approximately(workspace.scrollX - before.x, -100, 1);
    assert.approximately(workspace.scrollY - before.y, -80, 1);
  });

  test('variables: create, use from the flyout, rename, delete, undo', async () => {
    const variable = workspace.createVariable('score', '', 'score-id');
    const hat = E2E.makeBlock(workspace, 'event_whenflagclicked', 150, 150);
    const set = await dragFromFlyout('Variables', 'data_setvariableto', E2E.pointBelow(hat));
    assert.strictEqual(set.getField('VARIABLE').getValue(), variable.getId());
    assert.strictEqual(set.getField('VARIABLE').getText(), 'score');

    workspace.renameVariableById(variable.getId(), 'points');
    assert.strictEqual(set.getField('VARIABLE').getText(), 'points');

    workspace.clearUndo();
    workspace.deleteVariableById(variable.getId());
    assert.isNull(workspace.getVariableById(variable.getId()));
    assert.isNull(workspace.getBlockById(set.id), 'uses are deleted');
    assert.isNull(hat.getNextBlock());

    undo();
    assert.isOk(workspace.getVariableById(variable.getId()), 'undo restores the variable');
    const restored = workspace.getBlockById(set.id);
    assert.isOk(restored, 'undo restores the use');
    assert.strictEqual(hat.getNextBlock(), restored);
  });

  suite('procedures', () => {
    const procXml = (name, defId, callId) => {
      const argIds = `[&quot;${name}-arg&quot;]`;
      const def = `
        <block type="procedures_definition" id="${defId}" x="150" y="150">
          <statement name="custom_block">
            <shadow type="procedures_prototype" id="${defId}-proto">
              <mutation proccode="${name} %s" argumentids="${argIds}"
                argumentnames="[&quot;x&quot;]" argumentdefaults="[&quot;&quot;]" warp="false"></mutation>
              <value name="${name}-arg">
                <shadow type="argument_reporter_string_number" id="${defId}-argrep">
                  <field name="VALUE">x</field>
                </shadow>
              </value>
            </shadow>
          </statement>
        </block>`;
      const call = callId ? `
        <block type="procedures_call" id="${callId}" x="150" y="400">
          <mutation proccode="${name} %s" argumentids="${argIds}" warp="false"></mutation>
          <value name="${name}-arg"><shadow type="text"><field name="TEXT">hi</field></shadow></value>
        </block>` : '';
      return def + call;
    };

    const dragToToolbox = async block => {
      const flyout = E2E.centerOf(workspace.getFlyout().svgGroup_);
      await E2E.dragBlockTo(block, flyout.x, flyout.y);
    };

    test('the flyout lists a call block for each definition', async () => {
      E2E.loadXml(workspace, `<xml>${procXml('foo', 'foo-def')}</xml>`);
      // scratch-gui refreshes the toolbox after loading a project.
      workspace.refreshToolboxSelection_();
      await E2E.selectCategory(workspace, 'My Blocks');
      const calls = workspace.getFlyout().getWorkspace().getTopBlocks(false)
          .filter(b => b.type === 'procedures_call');
      assert.lengthOf(calls, 1);
      assert.strictEqual(calls[0].getProcCode(), 'foo %s');
    });

    test('deleting a used definition is refused and rolled back', async () => {
      E2E.loadXml(workspace, `<xml>${procXml('foo', 'foo-def', 'foo-call')}</xml>`);
      E2E.flushEvents();
      workspace.clearUndo();
      const before = E2E.toXmlText(workspace);
      await dragToToolbox(workspace.getBlockById('foo-def'));
      assert.deepEqual(alerts, [Blockly.Msg.PROCEDURE_USED]);
      assert.isOk(workspace.getBlockById('foo-def'), 'definition restored');
      assert.strictEqual(E2E.toXmlText(workspace), before);
    });

    test('deleting an unused definition works even if another call is orphaned', async () => {
      // A call with no definition at all (e.g. from a broken project) must not
      // make every definition undeletable.
      E2E.loadXml(workspace,
          `<xml>${procXml('bar', 'bar-def')}${procXml('orphan', 'orphan-def', 'orphan-call')}</xml>`);
      workspace.getBlockById('orphan-def').dispose();
      assert.isOk(workspace.getBlockById('orphan-call'));
      await dragToToolbox(workspace.getBlockById('bar-def'));
      assert.deepEqual(alerts, []);
      assert.isNull(workspace.getBlockById('bar-def'), 'unused definition deleted');
    });

    test('a definition that only calls itself can be deleted', async () => {
      E2E.loadXml(workspace, `<xml>${procXml('rec', 'rec-def')}</xml>`);
      const def = workspace.getBlockById('rec-def');
      const callDom = Blockly.Xml.textToDom(`<xml>
        <block type="procedures_call" id="rec-call">
          <mutation proccode="rec %s" argumentids="[&quot;rec-arg&quot;]" warp="false"></mutation>
        </block>
      </xml>`).querySelector('block');
      const call = Blockly.Xml.domToBlock(callDom, workspace);
      E2E.runTimers();
      def.nextConnection.connect(call.previousConnection);
      await dragToToolbox(def);
      assert.deepEqual(alerts, []);
      assert.isNull(workspace.getBlockById('rec-def'));
      assert.isNull(workspace.getBlockById('rec-call'));
    });
  });

  test('project XML survives a load/save round trip into a fresh workspace', () => {
    const xml = `<xml xmlns="http://www.w3.org/1999/xhtml">
      <variables>
        <variable type="" id="v1" islocal="false" iscloud="false">my variable</variable>
        <variable type="list" id="l1" islocal="true" iscloud="false">my list</variable>
        <variable type="broadcast_msg" id="b1" islocal="false" iscloud="false">message1</variable>
      </variables>
      <block type="event_whenflagclicked" id="hat" x="10" y="20">
        <next>
          <block type="data_setvariableto" id="set">
            <field name="VARIABLE" id="v1" variabletype="">my variable</field>
            <value name="VALUE"><shadow type="text" id="set-v"><field name="TEXT">0</field></shadow></value>
            <next>
              <block type="control_forever" id="forever">
                <statement name="SUBSTACK">
                  <block type="data_addtolist" id="add">
                    <field name="LIST" id="l1" variabletype="list">my list</field>
                    <value name="ITEM">
                      <shadow type="text" id="add-v"><field name="TEXT">thing</field></shadow>
                      <block type="operator_add" id="op">
                        <value name="NUM1"><shadow type="math_number" id="n1"><field name="NUM">1</field></shadow></value>
                        <value name="NUM2"><shadow type="math_number" id="n2"><field name="NUM">2</field></shadow></value>
                      </block>
                    </value>
                  </block>
                </statement>
              </block>
            </next>
          </block>
        </next>
      </block>
      <comment id="wc" x="300" y="300" w="200" h="100" pinned="false" minimized="false">a note</comment>
    </xml>`;
    workspace.clear();
    E2E.loadXml(workspace, xml);
    const saved = E2E.toXmlText(workspace);

    const div = document.createElement('div');
    div.style.cssText = 'position: fixed; left: 0; top: 620px; width: 600px; height: 300px;';
    document.body.appendChild(div);
    const other = Blockly.inject(div, {media: '../../media/', rtl: E2E.RTL});
    try {
      E2E.loadXml(other, saved);
      assert.strictEqual(E2E.toXmlText(other), saved);
      assert.strictEqual(other.getBlockById('op').getParent().id, 'add');
      // The shadow under the reporter isn't a block, but must be kept.
      assert.isNull(other.getBlockById('add-v'));
      assert.include(E2E.toXmlText(other), 'id="add-v"');
      assert.strictEqual(other.getVariableById('l1').type, 'list');
      assert.lengthOf(other.getTopComments(false), 1);
    } finally {
      E2E.dispose(other);
      div.remove();
    }
  });
});
