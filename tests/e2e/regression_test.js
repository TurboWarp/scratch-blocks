'use strict';

suite('Regressions', () => {
  let workspace;
  let extraWorkspaces;

  setup(() => {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
    E2E.flushEvents();
    workspace.clearUndo();
    extraWorkspaces = [];
  });

  teardown(() => {
    for (const {div, workspace: ws} of extraWorkspaces) {
      E2E.dispose(ws);
      div.remove();
    }
    E2E.dispose(workspace);
    workspace = null;
  });

  const injectSecondWorkspace = (options = {}) => {
    const div = document.createElement('div');
    div.style.cssText = 'position: fixed; left: 0; top: 620px; width: 600px; height: 300px;';
    document.body.appendChild(div);
    const ws = Blockly.inject(div, {media: '../../media/', rtl: E2E.RTL, ...options});
    E2E.runTimers();
    extraWorkspaces.push({div, workspace: ws});
    return ws;
  };

  suite('Xml.textToDom falls back to the HTML parser', () => {
    test('control characters in a field are tolerated and preserved', () => {
      const text = 'a\u0001b\u001fc';
      E2E.loadXml(workspace, `<xml>
        <block type="looks_say" id="say" x="0" y="0">
          <value name="MESSAGE"><shadow type="text" id="msg"><field name="TEXT">${text}</field></shadow></value>
        </block>
      </xml>`);
      assert.strictEqual(workspace.getBlockById('msg').getFieldValue('TEXT'), text);
    });

    test('valid XML keeps attribute case', () => {
      const dom = Blockly.Xml.textToDom('<xml><category name="A" secondaryColour="#000000"></category></xml>');
      assert.strictEqual(dom.firstChild.getAttribute('secondaryColour'), '#000000');
    });

    test('text that is not XML does not come back as an <xml> element', () => {
      let result;
      try {
        result = Blockly.Xml.textToDom('this is not xml at all');
      } catch {
        return;
      }
      assert.notStrictEqual(result.nodeName.toLowerCase(), 'xml');
    });

    test('truncated XML is recovered', () => {
      E2E.loadXml(workspace, '<xml><block type="motion_movesteps" id="q" x="5" y="5"></block></xml');
      assert.isOk(workspace.getBlockById('q'));
    });

    test('procedures and variables load through the fallback', () => {
      E2E.loadXml(workspace, `<xml>
        <variables><variable type="" id="v" islocal="false" iscloud="false">x\u0001</variable></variables>
        <block type="procedures_definition" id="def" x="10" y="10">
          <statement name="custom_block">
            <shadow type="procedures_prototype" id="proto">
              <mutation proccode="go %s" argumentids="[&quot;a&quot;]" argumentnames="[&quot;n&quot;]"
                argumentdefaults="[&quot;&quot;]" warp="false"></mutation>
              <value name="a">
                <shadow type="argument_reporter_string_number" id="arg"><field name="VALUE">n</field></shadow>
              </value>
            </shadow>
          </statement>
          <next>
            <block type="data_setvariableto" id="set">
              <field name="VARIABLE" id="v" variabletype="">x\u0001</field>
              <value name="VALUE"><shadow type="text" id="val"><field name="TEXT">\u0002</field></shadow></value>
            </block>
          </next>
        </block>
      </xml>`);
      assert.strictEqual(workspace.getBlockById('proto').getProcCode(), 'go %s');
      assert.strictEqual(workspace.getBlockById('def').getNextBlock().id, 'set');
      assert.strictEqual(workspace.getVariableById('v').name, 'x\u0001');
      assert.strictEqual(workspace.getBlockById('val').getFieldValue('TEXT'), '\u0002');
    });
  });

  suite('prototype pollution sinks', () => {
    const KEY = 'e2ePolluted';

    setup(() => {
      Object.prototype[KEY] = 'polluted';
    });

    teardown(() => {
      delete Object.prototype[KEY];
    });

    test('createSvgElement ignores inherited attributes', () => {
      const el = Blockly.utils.createSvgElement('rect', {width: 5});
      assert.isFalse(el.hasAttribute(KEY));
      assert.strictEqual(el.getAttribute('width'), '5');
    });

    test('rendering and serializing blocks works while polluted', () => {
      const block = E2E.makeBlock(workspace, 'control_repeat', 100, 100);
      for (const el of block.getSvgRoot().querySelectorAll('*')) {
        assert.isFalse(el.hasAttribute(KEY), `${el.tagName} got polluted attribute`);
      }
      assert.notInclude(E2E.toXmlText(workspace), KEY);
      workspace.procedureReturnsWillChange();
      E2E.runTimers();
    });

    test('block mixin does not see inherited keys as overwrites', () => {
      const block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      block.mixin({e2eOwnMixinKey: 1});
      assert.strictEqual(block.e2eOwnMixinKey, 1);
    });

    test('warning text and developer variables ignore inherited keys', () => {
      const block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      block.setWarningText('careful');
      assert.strictEqual(block.warning.getText(), 'careful');
      assert.deepEqual(Blockly.Variables.allDeveloperVariables(workspace), []);
    });
  });

  suite('pasted blocks get fresh IDs', () => {
    test('pasting into another workspace never reuses the source IDs', () => {
      const a = E2E.makeBlock(workspace, 'control_repeat', 100, 100);
      const b = E2E.makeBlock(workspace, 'motion_movesteps', 100, 300);
      a.getInput('SUBSTACK').connection.connect(b.previousConnection);
      const sourceIds = E2E.allIds(workspace);
      Blockly.copy_(a);

      // Like a duplicated sprite, which has the same block IDs.
      const other = injectSecondWorkspace();
      E2E.loadXml(other, E2E.toXmlText(workspace));
      const otherBefore = new Set(E2E.allIds(other));
      other.paste(Blockly.clipboardXml_);
      const pasted = E2E.allIds(other).filter(id => !otherBefore.has(id));
      assert.lengthOf(pasted, 4, 'repeat, its shadow, move, its shadow');
      for (const id of pasted) {
        assert.notInclude(sourceIds, id);
      }
      E2E.assertUniqueIds(E2E.allIds(other));
    });

    test('pasting into an empty workspace re-randomizes IDs', () => {
      const a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      const sourceIds = E2E.allIds(workspace);
      Blockly.copy_(a);
      const other = injectSecondWorkspace();
      other.paste(Blockly.clipboardXml_);
      for (const id of E2E.allIds(other)) {
        assert.notInclude(sourceIds, id);
      }
    });

    test('pasting a commented block into a duplicate sprite does not reuse its comment ID', () => {
      const a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      a.setCommentText('note', 'source-comment-id', 300, 100, false);
      Blockly.copy_(a);
      const other = injectSecondWorkspace();
      E2E.loadXml(other, E2E.toXmlText(workspace));
      other.paste(Blockly.clipboardXml_);
      const ids = other.getAllBlocks().filter(b => b.comment).map(b => b.comment.id);
      assert.lengthOf(ids, 2);
      E2E.assertUniqueIds(ids);
    });

    test('pasting the same clipboard twice gives two distinct comment IDs', () => {
      const a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      a.setCommentText('note', 'source-comment-id', 300, 100, false);
      Blockly.copy_(a);
      const other = injectSecondWorkspace();
      other.paste(Blockly.clipboardXml_);
      other.paste(Blockly.clipboardXml_);
      E2E.assertUniqueIds(other.getTopBlocks(false).map(b => b.comment.id));
    });
  });

  test('toolbox category names are escaped in the flyout labels', () => {
    const name = 'Tricky "quotes" & <tags>';
    const escaped = name.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const other = injectSecondWorkspace({toolbox: `<xml>
      <category name="${escaped}" id="tricky&quot;id" colour="#123456" secondaryColour="#654321">
        <block type="motion_movesteps"></block>
      </category>
    </xml>`});
    assert.include(other.getFlyout().buttons_.map(button => button.text_), name);
  });

  test('FieldTextInput.fromJson defaults to empty text', () => {
    const field = Blockly.FieldTextInput.fromJson({});
    assert.strictEqual(field.getValue(), '');
    assert.strictEqual(field.getText(), '');
  });

  test('8-digit hex colours work for categories and blocks', () => {
    const other = injectSecondWorkspace({toolbox: `<xml>
      <category name="Alpha" id="alpha" colour="#11223380" secondaryColour="#44556680">
        <block type="motion_movesteps"></block>
      </category>
    </xml>`});
    const [category] = other.getToolbox().categoryMenu_.categories_;
    assert.strictEqual(category.colour_, '#11223380');
    assert.strictEqual(category.secondaryColour_, '#44556680');

    const block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    block.setColour('#aabbcc80', '#11223344', '#55667788');
    assert.strictEqual(block.getColour(), '#aabbcc80');
    assert.throws(() => block.setColour('#abcd', '#abcd', '#abcd'));
  });

  test('headless workspaces can connect blocks', () => {
    const headless = new Blockly.Workspace();
    try {
      const dom = Blockly.Xml.textToDom(`<xml>
        <block type="motion_movesteps" id="a"><next><block type="motion_turnright" id="b"></block></next></block>
      </xml>`);
      Blockly.Xml.domToWorkspace(dom, headless);
      const a = headless.getBlockById('a');
      const b = headless.getBlockById('b');
      b.unplug();
      a.nextConnection.connect(b.previousConnection);
      assert.strictEqual(a.getNextBlock(), b);
    } finally {
      headless.dispose();
    }
  });

  test('moving a block moves its comment and fires a comment move', async () => {
    const block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    block.setCommentText('note', 'c1', 300, 100, false);
    E2E.runTimers();
    E2E.flushEvents();
    const events = E2E.recordEvents(workspace);
    await E2E.dragBlock(block, E2E.RTL ? -100 : 100, 60);
    E2E.flushEvents();
    events.stop();
    const commentMoves = events.ofType(Blockly.Events.COMMENT_MOVE).filter(e => e.commentId === 'c1');
    assert.isAtLeast(commentMoves.length, 1, 'comment move fired');
    assert.isFalse(commentMoves.at(-1).isNull());
  });

  test('field mousedown during a drag does not start a field click', () => {
    const target = E2E.makeBlock(workspace, 'looks_say', 400, 100);
    const field = target.getInputTargetBlock('MESSAGE').getField('TEXT');
    const mover = E2E.makeBlock(workspace, 'motion_movesteps', 100, 300);
    E2E.flushEvents();
    const events = E2E.recordEvents(workspace);
    const start = E2E.grabPointOf(mover);
    E2E.mouse(mover.svgPath_, 'mousedown', start.x, start.y);
    E2E.mouse(document, 'mousemove', start.x + 40, start.y + 40);
    assert.isTrue(workspace.isDragging());
    const gesture = workspace.currentGesture_;
    // A second pointer lands on a field. The workspace's mousedown handler then
    // cancels the drag, dropping the block where it is.
    const fieldPoint = E2E.centerOf(field.getSvgRoot());
    E2E.mouse(field.getSvgRoot(), 'mousedown', fieldPoint.x, fieldPoint.y);
    assert.isNotOk(gesture.startField_, 'field was not attached to the drag gesture');
    assert.isNotOk(gesture.startBlock_ && gesture.startBlock_ !== mover,
        'target block was not attached to the drag gesture');
    E2E.mouse(document, 'mouseup', fieldPoint.x, fieldPoint.y);
    E2E.runTimers();
    E2E.flushEvents();
    events.stop();
    assert.isFalse(Blockly.WidgetDiv.isVisible(), 'no text editor opened');
    const stackClicks = events.filter(e => e.type === Blockly.Events.UI && e.element === 'stackclick');
    assert.lengthOf(stackClicks, 0, 'nothing ran');
  });

  test('block mousedown during a workspace drag does not start a block gesture', () => {
    const block = E2E.makeBlock(workspace, 'motion_movesteps', 300, 300);
    const start = E2E.workspaceCenter(workspace);
    start.y += 150;
    E2E.mouse(workspace.svgBackground_, 'mousedown', start.x, start.y);
    E2E.mouse(document, 'mousemove', start.x + 30, start.y + 30);
    assert.isTrue(workspace.isDragging());
    const gesture = workspace.currentGesture_;
    const p = E2E.grabPointOf(block);
    const before = block.getRelativeToSurfaceXY();
    E2E.mouse(block.svgPath_, 'mousedown', p.x, p.y);
    assert.isNotOk(gesture.startBlock_, 'block was not attached to the workspace drag');
    E2E.mouse(document, 'mousemove', p.x + 50, p.y + 50);
    E2E.mouse(document, 'mouseup', p.x + 50, p.y + 50);
    E2E.runTimers();
    assert.deepEqual(block.getRelativeToSurfaceXY(), before, 'block did not move');
    assert.isNull(workspace.currentGesture_);
  });

  test('My Blocks flyout puts the return block first and uses 12px gaps', () => {
    workspace.enableProcedureReturns();
    E2E.loadXml(workspace, `<xml>
      <block type="procedures_definition" id="d" x="0" y="0">
        <statement name="custom_block">
          <shadow type="procedures_prototype">
            <mutation proccode="p" argumentids="[]" argumentnames="[]" argumentdefaults="[]" warp="false"></mutation>
          </shadow>
        </statement>
      </block>
    </xml>`);
    const xmlList = Blockly.Procedures.flyoutCategory(workspace);
    const summary = xmlList.map(el =>
      `${el.tagName.toLowerCase()}:${el.getAttribute('type') || el.getAttribute('callbackkey')}`);
    assert.deepEqual(summary.slice(0, 3),
        ['button:OPEN_RETURN_DOCS', 'block:procedures_return', 'button:CREATE_PROCEDURE']);
    for (const el of xmlList.filter(el => el.tagName.toLowerCase() === 'block')) {
      assert.strictEqual(el.getAttribute('gap'), '12', `${el.getAttribute('type')} gap`);
    }
  });

  test('media:// image URLs resolve against the media path, in the flyout too', () => {
    Blockly.defineBlocksWithJsonArray([{
      type: 'e2e_media_image',
      message0: '%1',
      args0: [{type: 'field_image', src: 'media://icons/set-led_blue.svg', width: 40, height: 40}]
    }]);
    try {
      const other = injectSecondWorkspace({toolbox: `<xml>
        <category name="Img" id="img" colour="#123456" secondaryColour="#654321">
          <block type="e2e_media_image"></block>
        </category>
      </xml>`});
      const assertResolved = block => {
        const image = block.getSvgRoot().querySelector('image');
        assert.strictEqual(image.getAttributeNS('http://www.w3.org/1999/xlink', 'href'),
            '../../media/icons/set-led_blue.svg');
      };
      assertResolved(other.getFlyout().getWorkspace().getTopBlocks(false)[0]);
      const block = other.newBlock('e2e_media_image');
      block.initSvg();
      block.render();
      assertResolved(block);
      assert.strictEqual(block.inputList[0].fieldRow[0].getValue(), 'media://icons/set-led_blue.svg',
          'the field value keeps the media:// URL');
    } finally {
      delete Blockly.Blocks.e2e_media_image;
    }
  });

  test('long comments are not truncated', () => {
    const block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    const text = 'x'.repeat(20000);
    block.setCommentText(text, 'long', 300, 100, false);
    assert.isFalse(block.comment.textarea_.hasAttribute('maxlength'));
    const comment = Blockly.Xml.blockToDom(block).querySelector('comment');
    assert.strictEqual(comment.textContent, text);
  });

  test('value report box keeps spaces and allows selecting text', () => {
    const block = E2E.makeBlock(workspace, 'operator_add', 100, 100);
    workspace.reportValue(block.id, 'a    b');
    const box = Blockly.DropDownDiv.getContentDiv().querySelector('.valueReportBox');
    assert.isOk(box);
    assert.strictEqual(box.textContent, 'a    b');
    const style = getComputedStyle(box);
    assert.strictEqual(style.whiteSpace, 'pre-wrap');
    assert.strictEqual(style.userSelect || style.webkitUserSelect, 'text');
    Blockly.DropDownDiv.hideWithoutAnimation();
  });

  test('mouse down, mouse x/y and days since 2000 have flyout checkboxes', async () => {
    await E2E.selectCategory(workspace, 'Sensing');
    const flyout = workspace.getFlyout();
    for (const type of ['sensing_mousedown', 'sensing_mousex', 'sensing_mousey', 'sensing_dayssince2000']) {
      assert.isOk(flyout.checkboxes_[E2E.flyoutBlock(workspace, type).id], `${type} has a checkbox`);
    }
  });

  test('dropdowns show the full text of every option', () => {
    const field = new Blockly.FieldDropdown([['costume one', 'a'], ['costume two', 'b']]);
    assert.deepEqual(field.getOptions().map(([text]) => text), ['costume one', 'costume two']);
    assert.isNotOk(field.prefixField);
    assert.isNotOk(field.suffixField);
  });

  suite('procedure return types', () => {
    setup(() => {
      workspace.enableProcedureReturns();
      E2E.loadXml(workspace, `<xml>
        <block type="procedures_definition" id="def" x="100" y="100">
          <statement name="custom_block">
            <shadow type="procedures_prototype" id="proto">
              <mutation proccode="calc" argumentids="[]" argumentnames="[]" argumentdefaults="[]" warp="false"></mutation>
            </shadow>
          </statement>
        </block>
        <block type="procedures_call" id="call" x="100" y="400">
          <mutation proccode="calc" argumentids="[]" warp="false"></mutation>
        </block>
      </xml>`);
      E2E.placeAt(workspace.getBlockById('def'), 100, 100);
      E2E.placeAt(workspace.getBlockById('call'), 100, 400);
      workspace.refreshToolboxSelection_();
      E2E.flushEvents();
      workspace.clearUndo();
    });

    test('adding a return block from the flyout turns lone calls into reporters', async () => {
      const def = workspace.getBlockById('def');
      await E2E.selectCategory(workspace, 'My Blocks');
      const below = E2E.pointBelow(def);
      await E2E.dragBlockTo(E2E.flyoutBlock(workspace, 'procedures_return'), below.x, below.y);
      assert.strictEqual(def.getNextBlock().type, 'procedures_return');
      const call = workspace.getBlockById('call');
      assert.strictEqual(call.getReturn(), Blockly.PROCEDURES_CALL_TYPE_REPORTER);
      assert.isOk(call.outputConnection);
      assert.isNotOk(call.previousConnection);
      assert.strictEqual(E2E.flyoutBlock(workspace, 'procedures_call').getReturn(),
          Blockly.PROCEDURES_CALL_TYPE_REPORTER, 'flyout call block changes shape too');

      await E2E.dragBlock(def.getNextBlock(), E2E.RTL ? -200 : 200, 200);
      assert.strictEqual(workspace.getBlockById('call').getReturn(), Blockly.PROCEDURES_CALL_TYPE_STATEMENT,
          'removing the return makes it a statement again');
    });

    test('a call with a block under it is left alone', () => {
      const call = workspace.getBlockById('call');
      const below = E2E.makeBlock(workspace, 'motion_movesteps', 100, 600);
      call.nextConnection.connect(below.previousConnection);
      const ret = E2E.makeBlock(workspace, 'procedures_return', 400, 100);
      workspace.getBlockById('def').nextConnection.connect(ret.previousConnection);
      E2E.runTimers();
      assert.strictEqual(call.getReturn(), Blockly.PROCEDURES_CALL_TYPE_STATEMENT);
      assert.strictEqual(call.getNextBlock(), below);
    });
  });
});
