'use strict';

/**
 * Regression tests for specific fixes in the commit history.
 */
suite('Regressions', function() {
  var workspace;
  var extraWorkspaces;

  setup(function() {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
    E2E.flushEvents();
    workspace.clearUndo();
    extraWorkspaces = [];
  });

  teardown(function() {
    extraWorkspaces.forEach(function(entry) {
      E2E.dispose(entry.workspace);
      document.body.removeChild(entry.div);
    });
    E2E.dispose(workspace);
    workspace = null;
  });

  function injectSecondWorkspace(opt_options) {
    var div = document.createElement('div');
    div.style.cssText = 'position: fixed; left: 0; top: 620px; width: 600px; height: 300px;';
    document.body.appendChild(div);
    var ws = Blockly.inject(div, Object.assign({media: '../../media/', rtl: E2E.RTL},
        opt_options || {}));
    extraWorkspaces.push({div: div, workspace: ws});
    return ws;
  }

  suite('Xml.textToDom falls back to the HTML parser', function() {
    test('control characters in a field are tolerated and preserved', function() {
      var text = 'a\u0001b\u001fc';
      var xml = '<xml><block type="looks_say" id="say" x="0" y="0"><value name="MESSAGE">' +
          '<shadow type="text" id="msg"><field name="TEXT">' + text + '</field></shadow>' +
          '</value></block></xml>';
      var dom = Blockly.Xml.textToDom(xml);
      Blockly.Xml.domToWorkspace(dom, workspace);
      assert.strictEqual(workspace.getBlockById('msg').getFieldValue('TEXT'), text);
    });

    test('valid XML still uses the XML parser (case is kept)', function() {
      var dom = Blockly.Xml.textToDom('<xml><category name="A" secondaryColour="#000000"></category></xml>');
      assert.strictEqual(dom.firstChild.getAttribute('secondaryColour'), '#000000');
    });

    test('totally broken text does not come back as an <xml> element', function() {
      // goog.asserts is off in this build, so textToDom doesn't throw; it
      // returns whatever the XML parser produced (an error document).
      var result;
      try {
        result = Blockly.Xml.textToDom('this is not xml at all');
      } catch (e) {
        return;
      }
      assert.notStrictEqual(result.nodeName.toLowerCase(), 'xml');
    });

    test('truncated XML is recovered by the fallback', function() {
      var dom = Blockly.Xml.textToDom('<xml><block type="motion_movesteps" id="q" x="5" y="5"></block></xml');
      Blockly.Xml.domToWorkspace(dom, workspace);
      assert.isOk(workspace.getBlockById('q'));
    });

    test('procedures and variables load through the fallback', function() {
      var xml = '<xml><variables><variable type="" id="v" islocal="false" iscloud="false">x\u0001</variable></variables>' +
          '<block type="procedures_definition" id="def" x="10" y="10"><statement name="custom_block">' +
          '<shadow type="procedures_prototype" id="proto"><mutation proccode="go %s" argumentids="[&quot;a&quot;]"' +
          ' argumentnames="[&quot;n&quot;]" argumentdefaults="[&quot;&quot;]" warp="false"></mutation>' +
          '<value name="a"><shadow type="argument_reporter_string_number" id="arg"><field name="VALUE">n</field></shadow></value>' +
          '</shadow></statement>' +
          '<next><block type="data_setvariableto" id="set"><field name="VARIABLE" id="v" variabletype="">x\u0001</field>' +
          '<value name="VALUE"><shadow type="text" id="val"><field name="TEXT">\u0002</field></shadow></value></block></next>' +
          '</block></xml>';
      Blockly.Xml.domToWorkspace(Blockly.Xml.textToDom(xml), workspace);
      assert.strictEqual(workspace.getBlockById('proto').getProcCode(), 'go %s');
      assert.strictEqual(workspace.getBlockById('def').getNextBlock().id, 'set');
      assert.strictEqual(workspace.getVariableById('v').name, 'x\u0001');
      assert.strictEqual(workspace.getBlockById('val').getFieldValue('TEXT'), '\u0002');
    });
  });

  suite('prototype pollution sinks', function() {
    var KEY = 'e2ePolluted';

    setup(function() {
      Object.prototype[KEY] = 'polluted';
    });

    teardown(function() {
      delete Object.prototype[KEY];
    });

    test('createSvgElement ignores inherited attributes', function() {
      var el = Blockly.utils.createSvgElement('rect', {width: 5});
      assert.isFalse(el.hasAttribute(KEY));
      assert.strictEqual(el.getAttribute('width'), '5');
    });

    test('rendering and serializing blocks works while polluted', async function() {
      var block = E2E.makeBlock(workspace, 'control_repeat', 100, 100);
      block.getSvgRoot().querySelectorAll('*').forEach(function(el) {
        assert.isFalse(el.hasAttribute(KEY), el.tagName + ' got polluted attribute');
      });
      var text = E2E.toXmlText(workspace);
      assert.notInclude(text, KEY);
      // Return type bookkeeping iterates over plain objects.
      workspace.procedureReturnsWillChange();
      await E2E.wait(10);
    });

    test('block mixin does not see inherited keys as overwrites', function() {
      var block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      block.mixin({e2eOwnMixinKey: 1});
      assert.strictEqual(block.e2eOwnMixinKey, 1);
    });

    test('warning text and developer variables ignore inherited keys', function() {
      var block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      block.setWarningText('careful');
      assert.strictEqual(block.warning.getText(), 'careful');
      assert.deepEqual(Blockly.Variables.allDeveloperVariables(workspace), []);
    });
  });

  suite('pasted blocks get fresh IDs', function() {
    test('pasting into another workspace never reuses the source IDs', function() {
      var a = E2E.makeBlock(workspace, 'control_repeat', 100, 100);
      var b = E2E.makeBlock(workspace, 'motion_movesteps', 100, 300);
      a.getInput('SUBSTACK').connection.connect(b.previousConnection);
      var sourceIds = E2E.allIds(workspace);
      Blockly.copy_(a);

      // Another sprite, e.g. a duplicate that has the same block IDs.
      var other = injectSecondWorkspace();
      Blockly.Xml.domToWorkspace(Blockly.Xml.workspaceToDom(workspace), other);
      var otherBefore = E2E.allIds(other);
      other.paste(Blockly.clipboardXml_);
      var pasted = E2E.allIds(other).filter(function(id) {
        return otherBefore.indexOf(id) === -1;
      });
      assert.lengthOf(pasted, 4, 'repeat, its shadow, move, its shadow');
      pasted.forEach(function(id) {
        assert.notInclude(sourceIds, id);
      });
      E2E.assertUniqueIds(E2E.allIds(other));
    });

    test('pasting into an empty workspace still re-randomizes IDs', function() {
      var a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      var sourceIds = E2E.allIds(workspace);
      Blockly.copy_(a);
      var other = injectSecondWorkspace();
      other.paste(Blockly.clipboardXml_);
      E2E.allIds(other).forEach(function(id) {
        assert.notInclude(sourceIds, id);
      });
    });

    test('pasting a commented block into a duplicate sprite does not reuse its comment ID', function() {
      var a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      a.setCommentText('note', 'source-comment-id', 300, 100, false);
      Blockly.copy_(a);
      var other = injectSecondWorkspace();
      Blockly.Xml.domToWorkspace(Blockly.Xml.workspaceToDom(workspace), other);
      other.paste(Blockly.clipboardXml_);
      var ids = other.getAllBlocks().filter(function(b) {
        return b.comment;
      }).map(function(b) {
        return b.comment.id;
      });
      assert.lengthOf(ids, 2);
      E2E.assertUniqueIds(ids);
    });

    test('pasting the same clipboard twice gives two distinct comment IDs', function() {
      var a = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
      a.setCommentText('note', 'source-comment-id', 300, 100, false);
      Blockly.copy_(a);
      var other = injectSecondWorkspace();
      other.paste(Blockly.clipboardXml_);
      other.paste(Blockly.clipboardXml_);
      var ids = other.getTopBlocks(false).map(function(b) {
        return b.comment.id;
      });
      E2E.assertUniqueIds(ids);
    });
  });

  test('toolbox category names are escaped in the flyout labels', function() {
    var name = 'Tricky "quotes" & <tags>';
    var toolbox = '<xml><category name="' + name.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
        '" id="tricky&quot;id" colour="#123456" secondaryColour="#654321">' +
        '<block type="motion_movesteps"></block></category></xml>';
    var other = injectSecondWorkspace({toolbox: toolbox});
    var labels = other.getFlyout().buttons_.map(function(button) {
      return button.text_;
    });
    assert.include(labels, name);
  });

  test('FieldTextInput.fromJson without text is empty, not "undefined"', function() {
    var field = Blockly.FieldTextInput.fromJson({});
    assert.strictEqual(field.getValue(), '');
    assert.strictEqual(field.getText(), '');
  });

  test('8-digit hex colours work for categories and blocks', function() {
    var toolbox = '<xml><category name="Alpha" id="alpha" colour="#11223380" secondaryColour="#44556680">' +
        '<block type="motion_movesteps"></block></category></xml>';
    var other = injectSecondWorkspace({toolbox: toolbox});
    var category = other.getToolbox().categoryMenu_.categories_[0];
    assert.strictEqual(category.colour_, '#11223380');
    assert.strictEqual(category.secondaryColour_, '#44556680');

    var block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    block.setColour('#aabbcc80', '#11223344', '#55667788');
    assert.strictEqual(block.getColour(), '#aabbcc80');
    assert.throws(function() {
      block.setColour('#abcd', '#abcd', '#abcd');
    });
  });

  test('headless workspaces can connect blocks', function() {
    var headless = new Blockly.Workspace();
    try {
      var dom = Blockly.Xml.textToDom('<xml><block type="motion_movesteps" id="a">' +
          '<next><block type="motion_turnright" id="b"></block></next></block></xml>');
      Blockly.Xml.domToWorkspace(dom, headless);
      var a = headless.getBlockById('a');
      var b = headless.getBlockById('b');
      b.unplug();
      a.nextConnection.connect(b.previousConnection);
      assert.strictEqual(a.getNextBlock(), b);
    } finally {
      headless.dispose();
    }
  });

  test('moving a block moves its comment and fires a comment move', async function() {
    var block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    block.setCommentText('note', 'c1', 300, 100, false);
    await E2E.wait(10);
    E2E.flushEvents();
    var events = E2E.recordEvents(workspace);
    await E2E.dragBlock(block, E2E.RTL ? -100 : 100, 60);
    E2E.flushEvents();
    events.stop();
    var commentMoves = events.ofType(Blockly.Events.COMMENT_MOVE).filter(function(e) {
      return e.commentId === 'c1';
    });
    assert.isAtLeast(commentMoves.length, 1, 'comment move fired');
    var last = commentMoves[commentMoves.length - 1];
    assert.isFalse(last.isNull());
  });

  test('field mousedown during a drag does not start a field click', async function() {
    var target = E2E.makeBlock(workspace, 'looks_say', 400, 100);
    var shadow = target.getInputTargetBlock('MESSAGE');
    var field = shadow.getField('TEXT');
    var events = E2E.recordEvents(workspace);
    var mover = E2E.makeBlock(workspace, 'motion_movesteps', 100, 300);
    E2E.flushEvents();
    events.length = 0;
    var start = E2E.grabPointOf(mover);
    E2E.mouse(mover.svgPath_, 'mousedown', start.x, start.y);
    E2E.mouse(document, 'mousemove', start.x + 40, start.y + 40);
    assert.isTrue(workspace.isDragging());
    var gesture = workspace.currentGesture_;
    // A second pointer lands on a field while the first is dragging.
    // (The workspace's own mousedown handler then sees a second start and
    // cancels the drag, dropping the block where it is.)
    var fieldPoint = E2E.centerOf(field.getSvgRoot());
    E2E.mouse(field.getSvgRoot(), 'mousedown', fieldPoint.x, fieldPoint.y);
    assert.isNotOk(gesture.startField_, 'field was not attached to the drag gesture');
    assert.isNotOk(gesture.startBlock_ && gesture.startBlock_ !== mover,
        'target block was not attached to the drag gesture');
    E2E.mouse(document, 'mouseup', fieldPoint.x, fieldPoint.y);
    await E2E.wait(10);
    E2E.flushEvents();
    events.stop();
    assert.isFalse(Blockly.WidgetDiv.isVisible(), 'no text editor opened');
    var stackClicks = events.filter(function(e) {
      return e.type === Blockly.Events.UI && e.element === 'stackclick';
    });
    assert.lengthOf(stackClicks, 0, 'nothing ran');
  });

  test('block mousedown during a workspace drag does not start a block gesture', async function() {
    var block = E2E.makeBlock(workspace, 'motion_movesteps', 300, 300);
    var start = E2E.workspaceCenter(workspace);
    start.y += 150;
    E2E.mouse(workspace.svgBackground_, 'mousedown', start.x, start.y);
    E2E.mouse(document, 'mousemove', start.x + 30, start.y + 30);
    assert.isTrue(workspace.isDragging());
    var gesture = workspace.currentGesture_;
    var p = E2E.grabPointOf(block);
    var before = block.getRelativeToSurfaceXY();
    E2E.mouse(block.svgPath_, 'mousedown', p.x, p.y);
    assert.isNotOk(gesture.startBlock_, 'block was not attached to the workspace drag');
    // Moving now must not drag the block.
    E2E.mouse(document, 'mousemove', p.x + 50, p.y + 50);
    E2E.mouse(document, 'mouseup', p.x + 50, p.y + 50);
    await E2E.wait(10);
    var after = block.getRelativeToSurfaceXY();
    assert.strictEqual(after.x, before.x);
    assert.strictEqual(after.y, before.y);
    assert.isNull(workspace.currentGesture_);
  });

  test('My Blocks flyout puts the return block first and uses 12px gaps', function() {
    workspace.enableProcedureReturns();
    E2E.loadXml(workspace, '<xml><block type="procedures_definition" id="d" x="0" y="0"><statement name="custom_block">' +
        '<shadow type="procedures_prototype"><mutation proccode="p" argumentids="[]" argumentnames="[]" argumentdefaults="[]" warp="false"></mutation></shadow>' +
        '</statement></block></xml>');
    var xmlList = Blockly.Procedures.flyoutCategory(workspace);
    var summary = xmlList.map(function(el) {
      return el.tagName.toLowerCase() + ':' + (el.getAttribute('type') || el.getAttribute('callbackkey'));
    });
    assert.deepEqual(summary.slice(0, 3), ['button:OPEN_RETURN_DOCS', 'block:procedures_return', 'button:CREATE_PROCEDURE']);
    xmlList.filter(function(el) {
      return el.tagName.toLowerCase() === 'block';
    }).forEach(function(el) {
      assert.strictEqual(el.getAttribute('gap'), '12', el.getAttribute('type') + ' gap');
    });
  });

  test('media:// image URLs resolve against the media path, in the flyout too', async function() {
    Blockly.defineBlocksWithJsonArray([{
      type: 'e2e_media_image',
      message0: '%1',
      args0: [{type: 'field_image', src: 'media://icons/set-led_blue.svg', width: 40, height: 40}]
    }]);
    try {
      var toolbox = '<xml><category name="Img" id="img" colour="#123456" secondaryColour="#654321">' +
          '<block type="e2e_media_image"></block></category></xml>';
      var other = injectSecondWorkspace({toolbox: toolbox});
      var check = function(block) {
        var image = block.getSvgRoot().querySelector('image');
        var href = image.getAttributeNS('http://www.w3.org/1999/xlink', 'href');
        assert.strictEqual(href, '../../media/icons/set-led_blue.svg');
      };
      check(other.getFlyout().getWorkspace().getTopBlocks(false)[0]);
      var block = other.newBlock('e2e_media_image');
      block.initSvg();
      block.render();
      check(block);
      // The value itself keeps the portable URL.
      assert.strictEqual(block.inputList[0].fieldRow[0].getValue(), 'media://icons/set-led_blue.svg');
    } finally {
      delete Blockly.Blocks['e2e_media_image'];
    }
  });

  test('long comments are not truncated', function() {
    var block = E2E.makeBlock(workspace, 'motion_movesteps', 100, 100);
    var text = new Array(20001).join('x');
    block.setCommentText(text, 'long', 300, 100, false);
    var textarea = block.comment.textarea_;
    assert.isFalse(textarea.hasAttribute('maxlength'));
    var xml = Blockly.Xml.blockToDom(block);
    var comment = xml.getElementsByTagName('comment')[0];
    assert.strictEqual(comment.textContent.length, 20000);
  });

  test('value report box keeps spaces and allows selecting text', function() {
    var block = E2E.makeBlock(workspace, 'operator_add', 100, 100);
    workspace.reportValue(block.id, 'a    b');
    var box = Blockly.DropDownDiv.getContentDiv().querySelector('.valueReportBox');
    assert.isOk(box);
    assert.strictEqual(box.textContent, 'a    b');
    var style = window.getComputedStyle(box);
    assert.strictEqual(style.whiteSpace, 'pre-wrap');
    var userSelect = style.userSelect || style.webkitUserSelect || style.MozUserSelect;
    assert.strictEqual(userSelect, 'text');
    Blockly.DropDownDiv.hideWithoutAnimation();
  });

  test('mouse down, mouse x/y and days since 2000 have flyout checkboxes', async function() {
    await E2E.selectCategory(workspace, 'Sensing');
    var flyout = workspace.getFlyout();
    ['sensing_mousedown', 'sensing_mousex', 'sensing_mousey', 'sensing_dayssince2000'].forEach(function(type) {
      var block = E2E.flyoutBlock(workspace, type);
      assert.isOk(flyout.checkboxes_[block.id], type + ' has a checkbox');
    });
  });

  test('dropdowns no longer trim common prefixes', function() {
    var field = new Blockly.FieldDropdown([['costume one', 'a'], ['costume two', 'b']]);
    assert.deepEqual(field.getOptions().map(function(o) {
      return o[0];
    }), ['costume one', 'costume two']);
    assert.isNotOk(field.prefixField);
    assert.isNotOk(field.suffixField);
  });

  suite('procedure return types', function() {
    var defXml = '<block type="procedures_definition" id="def" x="100" y="100"><statement name="custom_block">' +
        '<shadow type="procedures_prototype" id="proto"><mutation proccode="calc" argumentids="[]" argumentnames="[]" argumentdefaults="[]" warp="false"></mutation></shadow>' +
        '</statement></block>';
    var callXml = '<block type="procedures_call" id="call" x="100" y="400"><mutation proccode="calc" argumentids="[]" warp="false"></mutation></block>';

    setup(function() {
      workspace.enableProcedureReturns();
      E2E.loadXml(workspace, '<xml>' + defXml + callXml + '</xml>');
      E2E.placeAt(workspace.getBlockById('def'), 100, 100);
      E2E.placeAt(workspace.getBlockById('call'), 100, 400);
      workspace.refreshToolboxSelection_();
      E2E.flushEvents();
      workspace.clearUndo();
    });

    test('adding a return block from the flyout turns lone calls into reporters', async function() {
      var def = workspace.getBlockById('def');
      await E2E.selectCategory(workspace, 'My Blocks');
      var flyoutReturn = E2E.flyoutBlock(workspace, 'procedures_return');
      await E2E.dragBlockTo(flyoutReturn, E2E.pointBelow(def).x, E2E.pointBelow(def).y);
      await E2E.wait(10);
      assert.strictEqual(def.getNextBlock().type, 'procedures_return');
      var call = workspace.getBlockById('call');
      assert.strictEqual(call.getReturn(), Blockly.PROCEDURES_CALL_TYPE_REPORTER);
      assert.isOk(call.outputConnection);
      assert.isNotOk(call.previousConnection);

      // The flyout's call block changes shape too.
      var flyoutCall = E2E.flyoutBlock(workspace, 'procedures_call');
      assert.strictEqual(flyoutCall.getReturn(), Blockly.PROCEDURES_CALL_TYPE_REPORTER);

      // Removing the return makes it a statement again.
      await E2E.dragBlock(def.getNextBlock(), E2E.RTL ? -200 : 200, 200);
      await E2E.wait(10);
      assert.strictEqual(workspace.getBlockById('call').getReturn(), Blockly.PROCEDURES_CALL_TYPE_STATEMENT);
    });

    test('a call with a block under it is left alone', async function() {
      var call = workspace.getBlockById('call');
      var below = E2E.makeBlock(workspace, 'motion_movesteps', 100, 600);
      call.nextConnection.connect(below.previousConnection);
      var ret = E2E.makeBlock(workspace, 'procedures_return', 400, 100);
      workspace.getBlockById('def').nextConnection.connect(ret.previousConnection);
      await E2E.wait(10);
      assert.strictEqual(call.getReturn(), Blockly.PROCEDURES_CALL_TYPE_STATEMENT);
      assert.strictEqual(call.getNextBlock(), below);
    });
  });
});
