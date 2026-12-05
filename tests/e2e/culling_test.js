'use strict';

suite('Culling', () => {
  let workspace;

  setup(() => {
    workspace = E2E.inject();
    E2E.addAnchors(workspace);
  });

  teardown(() => {
    E2E.dispose(workspace);
    workspace = null;
  });

  const makeBlock = (type, x, y) => E2E.makeBlock(workspace, type, x, y);

  const viewRect = () => workspace.getParentSvg().getBoundingClientRect();

  /** Works even when culled. */
  const blockRect = block => {
    const root = block.getSvgRoot();
    const wasCulled = Blockly.utils.hasClass(root, 'blocklyCulled');
    Blockly.utils.removeClass(root, 'blocklyCulled');
    const rect = block.svgPath_.getBoundingClientRect();
    if (wasCulled) {
      Blockly.utils.addClass(root, 'blocklyCulled');
    }
    return rect;
  };

  /** Put the block `gap` screen pixels past an edge of the SVG; negative overlaps it. */
  const placePastEdge = (block, edge, gap) => {
    const view = viewRect();
    const rect = blockRect(block);
    const delta = {
      right: [view.right + gap - rect.left, 0],
      left: [view.left - gap - rect.right, 0],
      bottom: [0, view.bottom + gap - rect.top],
      top: [0, view.top - gap - rect.bottom]
    }[edge];
    block.moveBy(delta[0] / workspace.scale, delta[1] / workspace.scale);
  };

  test('top-level blocks are observed, children are not', () => {
    const parent = makeBlock('motion_movesteps', 100, 100);
    const child = makeBlock('motion_turnright', 100, 300);
    parent.nextConnection.connect(child.previousConnection);
    const {observing} = workspace.intersectionObserver;
    assert.include(observing, parent);
    assert.notInclude(observing, child);
    const shadow = parent.getInputTargetBlock('STEPS');
    assert.isTrue(shadow.isShadow());
    assert.notInclude(observing, shadow);
  });

  test('visible block is not culled', async () => {
    const block = makeBlock('motion_movesteps', 100, 100);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    assert.isTrue(E2E.isRendered(block));
  });

  for (const edge of ['left', 'right', 'top', 'bottom']) {
    test(`block far past the ${edge} edge is culled`, async () => {
      const block = makeBlock('motion_movesteps', 100, 100);
      placePastEdge(block, edge, 200);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
      assert.isFalse(E2E.isRendered(block));
    });

    test(`block partially past the ${edge} edge is not culled`, async () => {
      const block = makeBlock('motion_movesteps', 100, 100);
      placePastEdge(block, edge, -5);
      await E2E.cull(workspace);
      assert.isFalse(E2E.isCulled(block));
    });

    test(`block just past the ${edge} edge is kept for its glow margin`, async () => {
      const block = makeBlock('motion_movesteps', 100, 100);
      // The margin is 12 workspace units.
      placePastEdge(block, edge, 6 * workspace.scale);
      await E2E.cull(workspace);
      assert.isFalse(E2E.isCulled(block));
      placePastEdge(block, edge, 20 * workspace.scale);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
    });
  }

  test('glow margin scales with zoom', async () => {
    workspace.setScale(3);
    const block = makeBlock('motion_movesteps', 100, 100);
    // 20 screen pixels at 3x is under 12 workspace units.
    placePastEdge(block, 'bottom', 20);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    placePastEdge(block, 'bottom', 12 * 3 + 10);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(block));
  });

  test('culling hides the entire subtree, including fields and children', async () => {
    const parent = makeBlock('control_repeat', 100, 100);
    const child = makeBlock('looks_say', 300, 300);
    parent.getInput('SUBSTACK').connection.connect(child.previousConnection);
    placePastEdge(parent, 'bottom', 500);
    await E2E.cull(workspace);
    const descendants = parent.getSvgRoot().querySelectorAll('*');
    assert.isAbove(descendants.length, 10);
    for (const descendant of descendants) {
      assert.strictEqual(getComputedStyle(descendant).display, 'none',
          `descendant ${descendant.tagName} should be display: none`);
    }
    assert.isFalse(E2E.isRendered(child));
  });

  test('scrolling a block out of view culls it and scrolling back restores it', async () => {
    const block = makeBlock('motion_movesteps', 100, 100);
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

  test('zooming out reveals blocks that were culled', async () => {
    const block = makeBlock('motion_movesteps', 100, 100);
    placePastEdge(block, 'bottom', 100);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(block));
    workspace.setScale(0.25);
    await E2E.flushMicrotasks();
    assert.isFalse(E2E.isCulled(block));
  });

  test('zooming in culls blocks pushed out of view', async () => {
    const block = makeBlock('motion_movesteps', 100, 100);
    placePastEdge(block, 'bottom', -40);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));
    workspace.setScale(4);
    E2E.scrollTo(workspace, E2E.originX(workspace), 0);
    await E2E.flushMicrotasks();
    assert.isTrue(E2E.isCulled(block));
  });

  test('dragging the workspace updates culling', async () => {
    const block = makeBlock('motion_movesteps', 100, 100);
    await E2E.cull(workspace);
    assert.isFalse(E2E.isCulled(block));

    const start = E2E.workspaceCenter(workspace);
    await E2E.drag(workspace.svgBackground_, start, 0, -(viewRect().height - 50), {
      beforeUp: async () => {
        await E2E.flushMicrotasks();
        assert.isTrue(workspace.isDragging(), 'workspace should be dragging');
        assert.isTrue(E2E.isCulled(block), 'culled during the drag');
      }
    });
    assert.isTrue(E2E.isCulled(block), 'culled after the drag');
  });

  test('resizing the workspace reveals blocks (resize queues a check)', async () => {
    const div = document.getElementById('blocklyDiv');
    const oldHeight = div.style.height;
    try {
      const block = makeBlock('motion_movesteps', 100, 100);
      placePastEdge(block, 'bottom', 100);
      await E2E.cull(workspace);
      assert.isTrue(E2E.isCulled(block));
      div.style.height = `${div.offsetHeight + 300}px`;
      Blockly.svgResize(workspace);
      await E2E.flushMicrotasks();
      assert.isFalse(E2E.isCulled(block));
    } finally {
      div.style.height = oldHeight;
    }
  });

  test('attaching a culled script to a visible one un-culls it', async () => {
    const visible = makeBlock('motion_movesteps', 100, 100);
    const offscreen = makeBlock('motion_turnright', 100, 100);
    placePastEdge(offscreen, 'bottom', 400);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(offscreen));

    visible.nextConnection.connect(offscreen.previousConnection);
    assert.isFalse(E2E.isCulled(offscreen), 'child should not keep blocklyCulled');
    assert.isTrue(E2E.isRendered(offscreen));
    assert.notInclude(workspace.intersectionObserver.observing, offscreen);

    await E2E.cull(workspace);
    assert.isTrue(E2E.isRendered(offscreen));
  });

  test('dragging a block out of a stack starts observing it', async () => {
    const parent = makeBlock('motion_movesteps', 100, 100);
    const child = makeBlock('motion_turnright', 100, 300);
    parent.nextConnection.connect(child.previousConnection);
    assert.notInclude(workspace.intersectionObserver.observing, child);
    await E2E.dragBlock(child, E2E.RTL ? -150 : 150, 150);
    assert.strictEqual(workspace.getBlockById(child.id), child, 'child should not be deleted');
    assert.isNull(child.getParent(), 'child should be unplugged');
    assert.include(workspace.intersectionObserver.observing, child);
  });

  test('disposed blocks stop being observed', () => {
    const a = makeBlock('motion_movesteps', 100, 100);
    const b = makeBlock('motion_movesteps', 100, 200);
    a.dispose();
    assert.notInclude(workspace.intersectionObserver.observing, a);
    assert.include(workspace.intersectionObserver.observing, b);
    workspace.clear();
    assert.deepEqual(workspace.intersectionObserver.observing, []);
    const c = makeBlock('motion_movesteps', 100, 100);
    assert.include(workspace.intersectionObserver.observing, c);
  });

  test('observer is disposed with the workspace', () => {
    const observer = workspace.intersectionObserver;
    makeBlock('motion_movesteps', 100, 100);
    E2E.dispose(workspace);
    assert.isNull(workspace.intersectionObserver);
    assert.deepEqual(observer.observing, []);
    observer.checkForIntersections();
    workspace = null;
  });

  test('many translates in one task cause one check', async () => {
    const observer = workspace.intersectionObserver;
    const original = observer.checkForIntersections;
    let calls = 0;
    observer.checkForIntersections = (...args) => {
      calls++;
      return original.apply(observer, args);
    };
    makeBlock('motion_movesteps', 100, 100);
    await E2E.flushMicrotasks();
    calls = 0;
    for (let i = 0; i < 50; i++) {
      workspace.translate(-i, -i);
    }
    assert.strictEqual(calls, 0, 'check is deferred');
    await E2E.flushMicrotasks();
    assert.strictEqual(calls, 1, 'check runs once');
  });

  test('loading offscreen scripts from XML culls them without a scroll', async () => {
    workspace.clear();
    E2E.loadXml(workspace, `<xml>
      <block type="motion_movesteps" id="near" x="50" y="50"></block>
      <block type="motion_movesteps" id="far" x="50" y="20000"></block>
    </xml>`);
    await E2E.flushMicrotasks();
    assert.isFalse(E2E.isCulled(workspace.getBlockById('near')));
    assert.isTrue(E2E.isCulled(workspace.getBlockById('far')),
        'far script should be culled right after loading');
    E2E.assertCullingConsistent(workspace);
  });

  test('culling matches the screen after a random mix of moves, scrolls and zooms', async () => {
    let seed = 12345;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const types = ['motion_movesteps', 'looks_say', 'control_repeat', 'operator_add', 'event_whenflagclicked'];
    const blocks = Array.from({length: 40}, (_, i) =>
      makeBlock(types[i % types.length], rand() * 4000 - 2000, rand() * 4000 - 2000));
    for (let step = 0; step < 25; step++) {
      const r = rand();
      if (r < 0.4) {
        E2E.scrollTo(workspace, rand() * 4000 - 2000, rand() * 4000 - 2000);
      } else if (r < 0.6) {
        workspace.setScale(0.25 + rand() * 3);
      } else {
        const block = blocks[Math.floor(rand() * blocks.length)];
        block.moveBy(rand() * 1000 - 500, rand() * 1000 - 500);
        // moveBy doesn't queue a check by itself.
        workspace.queueIntersectionCheck();
      }
      await E2E.flushMicrotasks();
      E2E.assertCullingConsistent(workspace);
    }
  });

  test('text measured while culled has the right width', async () => {
    const text = `culled text ${Math.random().toString(36).slice(2)}`;
    const culled = makeBlock('looks_say', 100, 100);
    placePastEdge(culled, 'bottom', 300);
    await E2E.cull(workspace);
    assert.isTrue(E2E.isCulled(culled));
    culled.getInputTargetBlock('MESSAGE').setFieldValue(text, 'TEXT');

    const reference = makeBlock('looks_say', 100, 100);
    reference.getInputTargetBlock('MESSAGE').setFieldValue(text, 'TEXT');

    const culledWidth = culled.getHeightWidth().width;
    assert.isAbove(culledWidth, 100);
    assert.approximately(culledWidth, reference.getHeightWidth().width, 0.5);
  });

  test('canvas text measurement matches the SVG layout', () => {
    const block = makeBlock('looks_say', 100, 100);
    const message = block.getInputTargetBlock('MESSAGE');
    for (const text of ['Hello!', 'WWWWWWWWWW', 'iiiiiiiiii', 'The quick brown fox', '1234567890']) {
      message.setFieldValue(text, 'TEXT');
      const {textElement_: textElement} = message.getField('TEXT');
      const svgWidth = textElement.getComputedTextLength();
      assert.approximately(Blockly.Field.measureText_(textElement), svgWidth,
          Math.max(1, svgWidth * 0.02), `width of "${text}"`);
    }
    const label = block.inputList[0].fieldRow[0];
    if (label?.textElement_) {
      assert.approximately(Blockly.Field.measureText_(label.textElement_),
          label.textElement_.getComputedTextLength(), 1, 'label width');
    }
  });

  test('flyout blocks are culled and revealed as the flyout scrolls', async () => {
    const flyoutWorkspace = workspace.getFlyout().getWorkspace();
    assert.isOk(flyoutWorkspace.intersectionObserver, 'flyout workspace has an observer');
    await E2E.selectCategory(workspace, 'Motion');
    const first = E2E.flyoutBlock(workspace, 'motion_movesteps');
    assert.isFalse(E2E.isCulled(first), 'first motion block visible');

    await E2E.selectCategory(workspace, 'My Blocks');
    assert.isTrue(E2E.isCulled(first), 'first motion block culled after scrolling to the end');

    const flyoutRect = workspace.getFlyout().svgGroup_.getBoundingClientRect();
    for (const block of flyoutWorkspace.getTopBlocks(false)) {
      if (!E2E.isCulled(block)) {
        assert.isTrue(E2E.isRendered(block), `${block.type} rendered`);
        continue;
      }
      const rect = blockRect(block);
      const overlaps = rect.bottom > flyoutRect.top && rect.top < flyoutRect.bottom;
      assert.isFalse(overlaps, `${block.type} is culled but visible in the flyout`);
    }
  });
});
