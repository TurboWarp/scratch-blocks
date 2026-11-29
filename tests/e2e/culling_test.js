'use strict';

/**
 * Tests for the visibility-based culling in core/intersection_observer.js.
 * Top-level scripts that are entirely outside the viewport get the
 * blocklyCulled class (display: none on the whole subtree).
 */
suite('Culling', function() {
  var workspace;

  setup(function() {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
  });

  teardown(function() {
    E2E.dispose(workspace);
    workspace = null;
  });

  /** Create a rendered top-level block at workspace coordinates (x, y). */
  function makeBlock(type, x, y) {
    return E2E.makeBlock(workspace, type, x, y);
  }

  /** Screen-space bounding box of the visible blocks area. */
  function viewRect() {
    return workspace.getParentSvg().getBoundingClientRect();
  }

  /**
   * Move a top-level block so that its edge is `gap` screen pixels past the
   * given edge of the SVG ('left', 'right', 'top', 'bottom').
   * Positive gap means the block is fully outside.
   */
  function placePastEdge(block, edge, gap) {
    var view = viewRect();
    var root = block.getSvgRoot();
    var wasCulled = Blockly.utils.hasClass(root, 'blocklyCulled');
    Blockly.utils.removeClass(root, 'blocklyCulled');
    var rect = block.svgPath_.getBoundingClientRect();
    if (wasCulled) {
      Blockly.utils.addClass(root, 'blocklyCulled');
    }
    var dx = 0;
    var dy = 0;
    if (edge === 'right') {
      dx = view.right + gap - rect.left;
    } else if (edge === 'left') {
      dx = view.left - gap - rect.right;
    } else if (edge === 'bottom') {
      dy = view.bottom + gap - rect.top;
    } else if (edge === 'top') {
      dy = view.top - gap - rect.bottom;
    }
    block.moveBy(dx / workspace.scale, dy / workspace.scale);
  }

  test('top-level blocks are observed, children are not', function() {
    var parent = makeBlock('motion_movesteps', 100, 100);
    var child = makeBlock('motion_turnright', 100, 300);
    parent.nextConnection.connect(child.previousConnection);
    var observing = workspace.intersectionObserver.observing;
    assert.include(observing, parent);
    assert.notInclude(observing, child);
    // Shadows inside inputs are children too.
    var shadow = parent.getInputTargetBlock('STEPS');
    assert.isTrue(shadow.isShadow());
    assert.notInclude(observing, shadow);
  });

  test('visible block is not culled', async function() {
    var block = makeBlock('motion_movesteps', 100, 100);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    assert.isTrue(E2E.isRendered(block));
  });

  ['left', 'right', 'top', 'bottom'].forEach(function(edge) {
    test('block far past the ' + edge + ' edge is culled', async function() {
      var block = makeBlock('motion_movesteps', 100, 100);
      placePastEdge(block, edge, 200);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
      assert.isFalse(E2E.isRendered(block));
    });

    test('block partially past the ' + edge + ' edge is not culled', async function() {
      var block = makeBlock('motion_movesteps', 100, 100);
      // Overlap the viewport by 5 pixels.
      placePastEdge(block, edge, -5);
      await E2E.cull(workspace);
      assert.isFalse(E2E.isCulled(block));
    });

    test('block just past the ' + edge + ' edge is kept for its glow margin', async function() {
      var block = makeBlock('motion_movesteps', 100, 100);
      // The margin is 12 workspace units.
      placePastEdge(block, edge, 6 * workspace.scale);
      await E2E.cull(workspace);
      assert.isFalse(E2E.isCulled(block));
      placePastEdge(block, edge, 20 * workspace.scale);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
    });
  });

  test('glow margin scales with zoom', async function() {
    workspace.setScale(3);
    var block = makeBlock('motion_movesteps', 100, 100);
    // 20 screen pixels at 3x is under 12 workspace units, so still in margin.
    placePastEdge(block, 'bottom', 20);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    placePastEdge(block, 'bottom', 12 * 3 + 10);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(block));
  });

  test('culling hides the entire subtree, including fields and children', async function() {
    var parent = makeBlock('control_repeat', 100, 100);
    var child = makeBlock('looks_say', 300, 300);
    parent.getInput('SUBSTACK').connection.connect(child.previousConnection);
    placePastEdge(parent, 'bottom', 500);
    await E2E.cull(workspace);
    var root = parent.getSvgRoot();
    var descendants = root.querySelectorAll('*');
    assert.isAbove(descendants.length, 10);
    for (var i = 0; i < descendants.length; i++) {
      assert.strictEqual(window.getComputedStyle(descendants[i]).display, 'none',
          'descendant ' + descendants[i].tagName + ' should be display: none');
    }
    assert.isFalse(E2E.isRendered(child));
  });

  test('scrolling a block out of view culls it and scrolling back restores it', async function() {
    var block = makeBlock('motion_movesteps', 100, 100);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));

    E2E.scrollTo(workspace, E2E.originX(workspace), 2500);
    await E2E.flushMicrotasks();
    assert.isTrue(E2E.isCulled(block), 'culled after scrolling away');

    E2E.scrollTo(workspace, E2E.originX(workspace), 0);
    await E2E.flushMicrotasks();
    assert.isFalse(E2E.isCulled(block), 'visible after scrolling back');
    assert.isTrue(E2E.isRendered(block));
  });

  test('zooming out reveals blocks that were culled', async function() {
    var block = makeBlock('motion_movesteps', 100, 100);
    placePastEdge(block, 'bottom', 100);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(block));
    workspace.setScale(0.25);
    await E2E.flushMicrotasks();
    assert.isFalse(E2E.isCulled(block));
  });

  test('zooming in culls blocks pushed out of view', async function() {
    var block = makeBlock('motion_movesteps', 100, 100);
    placePastEdge(block, 'bottom', -40);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    workspace.setScale(4);
    E2E.scrollTo(workspace, E2E.originX(workspace), 0);
    await E2E.flushMicrotasks();
    assert.isTrue(E2E.isCulled(block));
  });

  test('dragging the workspace updates culling', async function() {
    var block = makeBlock('motion_movesteps', 100, 100);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));

    var start = E2E.workspaceCenter(workspace);
    var view = viewRect();
    await E2E.drag(workspace.svgBackground_, start, 0, -(view.height - 50), {
      beforeUp: async function() {
        await E2E.flushMicrotasks();
        assert.isTrue(workspace.isDragging(), 'workspace should be dragging');
        assert.isTrue(E2E.isCulled(block), 'culled during the drag');
      }
    });
    await E2E.flushMicrotasks();
    assert.isTrue(E2E.isCulled(block), 'culled after the drag');
  });

  test('resizing the workspace reveals blocks (resize queues a check)', async function() {
    var div = document.getElementById('blocklyDiv');
    var oldHeight = div.style.height;
    try {
      var block = makeBlock('motion_movesteps', 100, 100);
      placePastEdge(block, 'bottom', 100);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
      div.style.height = (div.offsetHeight + 300) + 'px';
      Blockly.svgResize(workspace);
      await E2E.flushMicrotasks();
      assert.isFalse(E2E.isCulled(block));
    } finally {
      div.style.height = oldHeight;
    }
  });

  test('attaching a culled script to a visible one un-culls it', async function() {
    var visible = makeBlock('motion_movesteps', 100, 100);
    var offscreen = makeBlock('motion_turnright', 100, 100);
    placePastEdge(offscreen, 'bottom', 400);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(offscreen));

    visible.nextConnection.connect(offscreen.previousConnection);
    assert.isFalse(E2E.isCulled(offscreen), 'child should not keep blocklyCulled');
    assert.isTrue(E2E.isRendered(offscreen));
    assert.notInclude(workspace.intersectionObserver.observing, offscreen);

    // And later checks don't touch it, even though it's still "far" by its
    // old cached position.
    await E2E.cull(workspace);
    assert.isTrue(E2E.isRendered(offscreen));
  });

  test('dragging a block out of a stack starts observing it', async function() {
    var parent = makeBlock('motion_movesteps', 100, 100);
    var child = makeBlock('motion_turnright', 100, 300);
    parent.nextConnection.connect(child.previousConnection);
    assert.notInclude(workspace.intersectionObserver.observing, child);
    await E2E.dragBlock(child, E2E.RTL ? -150 : 150, 150);
    assert.strictEqual(workspace.getBlockById(child.id), child, 'child should not be deleted');
    assert.isNull(child.getParent(), 'child should be unplugged');
    assert.include(workspace.intersectionObserver.observing, child);
  });

  test('disposed blocks stop being observed', async function() {
    var a = makeBlock('motion_movesteps', 100, 100);
    var b = makeBlock('motion_movesteps', 100, 200);
    a.dispose();
    assert.notInclude(workspace.intersectionObserver.observing, a);
    assert.include(workspace.intersectionObserver.observing, b);
    workspace.clear();
    assert.deepEqual(workspace.intersectionObserver.observing, []);
    // New blocks after a clear are still observed.
    var c = makeBlock('motion_movesteps', 100, 100);
    assert.include(workspace.intersectionObserver.observing, c);
  });

  test('observer is disposed with the workspace', function() {
    var observer = workspace.intersectionObserver;
    makeBlock('motion_movesteps', 100, 100);
    E2E.dispose(workspace);
    assert.isNull(workspace.intersectionObserver);
    assert.deepEqual(observer.observing, []);
    // A queued check after dispose must not throw.
    observer.checkForIntersections();
    workspace = null;
  });

  test('many translates in one task cause one check', async function() {
    var observer = workspace.intersectionObserver;
    var calls = 0;
    var original = observer.checkForIntersections;
    observer.checkForIntersections = function() {
      calls++;
      return original.apply(this, arguments);
    };
    makeBlock('motion_movesteps', 100, 100);
    await E2E.flushMicrotasks();
    calls = 0;
    for (var i = 0; i < 50; i++) {
      workspace.translate(-i, -i);
    }
    assert.strictEqual(calls, 0, 'check is deferred');
    await E2E.flushMicrotasks();
    assert.strictEqual(calls, 1, 'check runs once');
  });

  test('loading offscreen scripts from XML culls them without a scroll', async function() {
    workspace.clear();
    E2E.loadXml(workspace,
        '<xml><block type="motion_movesteps" id="near" x="50" y="50"></block>' +
        '<block type="motion_movesteps" id="far" x="50" y="20000"></block></xml>');
    // Keep the view at the top even though content now extends far down.
    await E2E.flushMicrotasks();
    await E2E.nextFrame();
    assert.isFalse(E2E.isCulled(workspace.getBlockById('near')));
    assert.isTrue(E2E.isCulled(workspace.getBlockById('far')),
        'far script should be culled right after loading');
    E2E.assertCullingConsistent(workspace);
  });

  test('culling matches the screen after a random mix of moves, scrolls and zooms', async function() {
    // Deterministic pseudo-random sequence.
    var seed = 12345;
    function rand() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    }
    var types = ['motion_movesteps', 'looks_say', 'control_repeat', 'operator_add', 'event_whenflagclicked'];
    var blocks = [];
    for (var i = 0; i < 40; i++) {
      blocks.push(makeBlock(types[i % types.length], rand() * 4000 - 2000, rand() * 4000 - 2000));
    }
    for (var step = 0; step < 25; step++) {
      var r = rand();
      if (r < 0.4) {
        E2E.scrollTo(workspace, rand() * 4000 - 2000, rand() * 4000 - 2000);
      } else if (r < 0.6) {
        workspace.setScale(0.25 + rand() * 3);
      } else {
        var b = blocks[Math.floor(rand() * blocks.length)];
        b.moveBy(rand() * 1000 - 500, rand() * 1000 - 500);
        // moveBy alone doesn't queue a check; the next scroll/zoom will.
        workspace.queueIntersectionCheck();
      }
      await E2E.flushMicrotasks();
      E2E.assertCullingConsistent(workspace);
    }
  });

  test('text measured while culled has the right width', async function() {
    var text = 'culled text ' + Math.random().toString(36).slice(2);
    var culled = makeBlock('looks_say', 100, 100);
    placePastEdge(culled, 'bottom', 300);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(culled));
    culled.getInputTargetBlock('MESSAGE').setFieldValue(text, 'TEXT');

    var reference = makeBlock('looks_say', 100, 100);
    reference.getInputTargetBlock('MESSAGE').setFieldValue(text, 'TEXT');

    var culledWidth = culled.getHeightWidth().width;
    var referenceWidth = reference.getHeightWidth().width;
    assert.isAbove(culledWidth, 100);
    assert.approximately(culledWidth, referenceWidth, 0.5);
  });

  test('canvas text measurement matches the SVG layout', function() {
    var block = makeBlock('looks_say', 100, 100);
    var samples = ['Hello!', 'WWWWWWWWWW', 'iiiiiiiiii', 'The quick brown fox', '1234567890'];
    samples.forEach(function(text) {
      block.getInputTargetBlock('MESSAGE').setFieldValue(text, 'TEXT');
      var field = block.getInputTargetBlock('MESSAGE').getField('TEXT');
      var textElement = field.textElement_;
      var canvasWidth = Blockly.Field.measureText_(textElement);
      var svgWidth = textElement.getComputedTextLength();
      assert.approximately(canvasWidth, svgWidth, Math.max(1, svgWidth * 0.02),
          'width of "' + text + '"');
    });
    // Labels use a different class (bold/other size) than inputs.
    var label = block.inputList[0].fieldRow[0];
    if (label && label.textElement_) {
      assert.approximately(Blockly.Field.measureText_(label.textElement_),
          label.textElement_.getComputedTextLength(), 1, 'label width');
    }
  });

  test('flyout blocks are culled and revealed as the flyout scrolls', async function() {
    var flyoutWorkspace = workspace.getFlyout().getWorkspace();
    assert.isOk(flyoutWorkspace.intersectionObserver, 'flyout workspace has an observer');
    await E2E.selectCategory(workspace, 'Motion');
    await E2E.flushMicrotasks();
    var first = E2E.flyoutBlock(workspace, 'motion_movesteps');
    assert.isFalse(E2E.isCulled(first), 'first motion block visible');

    await E2E.selectCategory(workspace, 'My Blocks');
    await E2E.flushMicrotasks();
    assert.isTrue(E2E.isCulled(first), 'first motion block culled after scrolling to the end');

    // Every block whose box overlaps the flyout's visible area must be rendered.
    var flyoutRect = workspace.getFlyout().svgGroup_.getBoundingClientRect();
    flyoutWorkspace.getTopBlocks(false).forEach(function(block) {
      if (E2E.isCulled(block)) {
        return;
      }
      assert.isTrue(E2E.isRendered(block), block.type + ' rendered');
    });
    flyoutWorkspace.getTopBlocks(false).forEach(function(block) {
      if (!E2E.isCulled(block)) {
        return;
      }
      // Temporarily uncull to measure where it really is.
      Blockly.utils.removeClass(block.getSvgRoot(), 'blocklyCulled');
      var rect = block.svgPath_.getBoundingClientRect();
      Blockly.utils.addClass(block.getSvgRoot(), 'blocklyCulled');
      var overlaps = rect.bottom > flyoutRect.top && rect.top < flyoutRect.bottom;
      assert.isFalse(overlaps, block.type + ' is culled but visible in the flyout');
    });
  });
});
