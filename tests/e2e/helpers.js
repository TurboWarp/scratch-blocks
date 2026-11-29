'use strict';

/**
 * Helpers for end-to-end tests that drive a real injected workspace with
 * synthetic mouse events.
 */
var E2E = {};

E2E.RTL = !!window.E2E_RTL;

E2E.wait = function(ms) {
  return new Promise(function(resolve) {
    setTimeout(resolve, ms || 0);
  });
};

/** Wait for queued microtasks (such as culling checks) to run. */
E2E.flushMicrotasks = async function() {
  for (var i = 0; i < 3; i++) {
    await Promise.resolve();
  }
};

E2E.nextFrame = function() {
  return new Promise(function(resolve) {
    requestAnimationFrame(function() {
      resolve();
    });
  });
};

E2E.inject = function(opt_options) {
  var options = Object.assign({
    comments: true,
    media: '../../media/',
    rtl: E2E.RTL,
    scrollbars: true,
    toolbox: Blockly.Blocks.defaultToolbox,
    sounds: false,
    zoom: {
      controls: true,
      wheel: true,
      startScale: 1,
      maxScale: 4,
      minScale: 0.25,
      scaleSpeed: 1.2
    }
  }, opt_options || {});
  var workspace = Blockly.inject('blocklyDiv', options);
  return workspace;
};

E2E.dispose = function(workspace) {
  if (!workspace) {
    return;
  }
  if (workspace.currentGesture_) {
    workspace.currentGesture_.cancel();
  }
  Blockly.Touch.clearTouchIdentifier();
  workspace.dispose();
  Blockly.DropDownDiv.hideWithoutAnimation();
  Blockly.WidgetDiv.hide(true);
};

E2E.loadXml = function(workspace, xmlText) {
  var dom = Blockly.Xml.textToDom(xmlText);
  return Blockly.Xml.domToWorkspace(dom, workspace);
};

E2E.toXmlText = function(workspace) {
  return Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));
};

/** Screen-space center of an element. */
E2E.centerOf = function(element) {
  var rect = element.getBoundingClientRect();
  return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
};

/**
 * A point on a block that is on the block itself (not on a child block or
 * field). Uses the top edge just inside the block's left side.
 */
E2E.grabPointOf = function(block) {
  var rect = block.svgPath_.getBoundingClientRect();
  var inset = 6 * block.workspace.scale;
  var x = block.RTL ? rect.right - inset : rect.left + inset;
  return {x: x, y: rect.top + inset};
};

E2E.mouse = function(target, type, x, y, opt_init) {
  var event = new MouseEvent(type, Object.assign({
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: type === 'mouseup' ? 0 : 1
  }, opt_init || {}));
  target.dispatchEvent(event);
  return event;
};

/**
 * Press on an element, move by (dx, dy) in screen pixels in a few steps,
 * then release.
 * @param {!Element} target Element to press on.
 * @param {{x: number, y: number}} start Screen point to press.
 * @param {number} dx
 * @param {number} dy
 * @param {Object=} opt_hooks {beforeUp: function()}
 */
E2E.drag = async function(target, start, dx, dy, opt_hooks) {
  var hooks = opt_hooks || {};
  var steps = 6;
  E2E.mouse(target, 'mousedown', start.x, start.y);
  for (var i = 1; i <= steps; i++) {
    E2E.mouse(document, 'mousemove', start.x + dx * i / steps,
        start.y + dy * i / steps);
  }
  if (hooks.beforeUp) {
    await hooks.beforeUp();
  }
  E2E.mouse(document, 'mouseup', start.x + dx, start.y + dy);
  // Snap and bump runs on a timeout.
  await E2E.wait(Blockly.BUMP_DELAY + 10);
};

/** Drag a block by its grab point by (dx, dy) screen pixels. */
E2E.dragBlock = function(block, dx, dy, opt_hooks) {
  var start = E2E.grabPointOf(block);
  return E2E.drag(block.svgPath_, start, dx, dy, opt_hooks);
};

/** Drag a block so that its grab point ends up at the given screen point. */
E2E.dragBlockTo = function(block, x, y, opt_hooks) {
  var start = E2E.grabPointOf(block);
  return E2E.drag(block.svgPath_, start, x - start.x, y - start.y, opt_hooks);
};

/**
 * Screen point where the top-left (or top-right in RTL) of a block would need
 * to be to attach below `block`.
 */
E2E.pointBelow = function(block) {
  var rect = block.svgPath_.getBoundingClientRect();
  var inset = 6 * block.workspace.scale;
  var x = block.RTL ? rect.right - inset : rect.left + inset;
  return {x: x, y: rect.bottom + inset - 2 * block.workspace.scale};
};

/** Click (press and release without moving) on an element. */
E2E.click = function(target, point) {
  var p = point || E2E.centerOf(target);
  E2E.mouse(target, 'mousedown', p.x, p.y);
  E2E.mouse(document, 'mouseup', p.x, p.y);
};

/** Select a toolbox category by name and wait for the flyout to settle. */
E2E.selectCategory = async function(workspace, name) {
  var toolbox = workspace.getToolbox();
  var categories = toolbox.categoryMenu_.categories_;
  for (var i = 0; i < categories.length; i++) {
    if (Blockly.utils.replaceMessageReferences(categories[i].name_) === name) {
      toolbox.setSelectedItem(categories[i]);
      // Scrolling the flyout to the category is animated.
      await E2E.wait(400);
      return categories[i];
    }
  }
  throw new Error('No category ' + name);
};

E2E.flyoutBlock = function(workspace, type) {
  var blocks = workspace.getFlyout().getWorkspace().getTopBlocks(false);
  for (var i = 0; i < blocks.length; i++) {
    if (blocks[i].type === type) {
      return blocks[i];
    }
  }
  throw new Error('No flyout block ' + type);
};

/** Screen point in the middle of the visible blocks area. */
E2E.workspaceCenter = function(workspace) {
  var rect = workspace.getParentSvg().getBoundingClientRect();
  var flyoutWidth = workspace.getFlyout() ? workspace.getFlyout().getWidth() : 0;
  var toolboxWidth = workspace.getToolbox() ? workspace.getToolbox().getWidth() : 0;
  var left = rect.left + (E2E.RTL ? 0 : flyoutWidth + toolboxWidth);
  var right = rect.right - (E2E.RTL ? flyoutWidth + toolboxWidth : 0);
  return {x: (left + right) / 2, y: (rect.top + rect.bottom) / 2};
};

/** Records every event fired on a workspace. */
E2E.recordEvents = function(workspace) {
  var events = [];
  var listener = function(e) {
    events.push(e);
  };
  workspace.addChangeListener(listener);
  events.stop = function() {
    workspace.removeChangeListener(listener);
  };
  events.ofType = function(type) {
    return events.filter(function(e) {
      return e.type === type;
    });
  };
  return events;
};

/** Run pending Blockly events now instead of on the next tick. */
E2E.flushEvents = function() {
  Blockly.Events.fireNow_();
};

E2E.isCulled = function(block) {
  return Blockly.utils.hasClass(block.getSvgRoot(), 'blocklyCulled');
};

/** Whether the browser actually renders this block (no hidden ancestor). */
E2E.isRendered = function(block) {
  var el = block.svgPath_;
  while (el && el.nodeType === 1) {
    if (window.getComputedStyle(el).display === 'none') {
      return false;
    }
    el = el.parentNode;
  }
  return true;
};

/** Run culling now and wait for it. */
E2E.cull = async function(workspace) {
  workspace.queueIntersectionCheck();
  await E2E.flushMicrotasks();
};

/** All block and shadow IDs in a workspace. */
E2E.allIds = function(workspace) {
  return workspace.getAllBlocks().map(function(b) {
    return b.id;
  });
};

E2E.assertUniqueIds = function(ids, message) {
  var seen = Object.create(null);
  var dupes = [];
  ids.forEach(function(id) {
    if (seen[id]) {
      dupes.push(id);
    }
    seen[id] = true;
  });
  assert.deepEqual(dupes, [], message || 'IDs should be unique');
};

/** Replace window.alert and record what it was called with. */
E2E.stubAlert = function() {
  var original = window.alert;
  var calls = [];
  window.alert = function(message) {
    calls.push(message);
  };
  calls.restore = function() {
    window.alert = original;
  };
  return calls;
};

/** XML for blocks with the shadows they get in the toolbox. */
E2E.BLOCK_XML = {
  motion_movesteps: '<block type="motion_movesteps"><value name="STEPS"><shadow type="math_number"><field name="NUM">10</field></shadow></value></block>',
  motion_turnright: '<block type="motion_turnright"><value name="DEGREES"><shadow type="math_number"><field name="NUM">15</field></shadow></value></block>',
  looks_say: '<block type="looks_say"><value name="MESSAGE"><shadow type="text"><field name="TEXT">Hello!</field></shadow></value></block>',
  control_repeat: '<block type="control_repeat"><value name="TIMES"><shadow type="math_whole_number"><field name="NUM">10</field></shadow></value></block>',
  control_forever: '<block type="control_forever"></block>',
  event_whenflagclicked: '<block type="event_whenflagclicked"></block>',
  operator_add: '<block type="operator_add"><value name="NUM1"><shadow type="math_number"><field name="NUM"></field></shadow></value><value name="NUM2"><shadow type="math_number"><field name="NUM"></field></shadow></value></block>',
  motion_xposition: '<block type="motion_xposition"></block>'
};

/**
 * Create a rendered top-level block (with shadows) at workspace coordinates
 * (x, y). In RTL, x is mirrored so that positive x is still "into" the view.
 */
E2E.makeBlock = function(workspace, type, x, y) {
  var xml = E2E.BLOCK_XML[type] || '<block type="' + type + '"></block>';
  var dom = Blockly.Xml.textToDom('<xml>' + xml + '</xml>').firstChild;
  var block = Blockly.Xml.domToBlock(dom, workspace);
  block.moveBy(E2E.RTL ? -(x || 0) : (x || 0), y || 0);
  return block;
};

/**
 * Put blocks far away in every direction so the content area is big enough
 * that moving test blocks around never makes the scrollbars clamp (which would
 * scroll the view to follow a lone block), then scroll to the origin.
 */
E2E.addAnchors = function(workspace, opt_distance) {
  var d = opt_distance || 20000;
  var anchors = [
    E2E.makeBlock(workspace, 'motion_xposition', -d, -d),
    E2E.makeBlock(workspace, 'motion_xposition', d, d)
  ];
  workspace.resizeContents();
  E2E.scrollTo(workspace, E2E.originX(workspace), 0);
  return anchors;
};

/**
 * Workspace x to put at the left of the view so that x=0 is at the start edge
 * of the visible blocks area (left in LTR, right in RTL).
 */
E2E.originX = function(workspace) {
  return E2E.RTL ? -workspace.getMetrics().viewWidth / workspace.scale : 0;
};

/** Scroll so workspace point (wx, wy) is at the top-left of the view. */
E2E.scrollTo = function(workspace, wx, wy) {
  var m = workspace.getMetrics();
  workspace.scrollbar.set(wx * workspace.scale - m.contentLeft,
      wy * workspace.scale - m.contentTop);
};

/** Screen rect of a whole script (block + children), even when culled. */
E2E.scriptRect = function(block) {
  var root = block.getSvgRoot();
  var wasCulled = Blockly.utils.hasClass(root, 'blocklyCulled');
  Blockly.utils.removeClass(root, 'blocklyCulled');
  var rect = root.getBoundingClientRect();
  if (wasCulled) {
    Blockly.utils.addClass(root, 'blocklyCulled');
  }
  return rect;
};

/**
 * Check that every top-level script is culled exactly when its real on-screen
 * box is entirely outside the workspace SVG (allowing for the glow margin).
 * Scripts within `slack` screen pixels of the boundary are not checked.
 */
E2E.assertCullingConsistent = function(workspace, opt_slack) {
  var slack = opt_slack === undefined ? 4 : opt_slack;
  var view = workspace.getParentSvg().getBoundingClientRect();
  var margin = 12 * workspace.scale;
  var problems = [];
  workspace.getTopBlocks(false).forEach(function(block) {
    var r = E2E.scriptRect(block);
    // Distance outside the margin-expanded view (positive = outside).
    var outside = Math.max(
        r.left - (view.right + margin),
        (view.left - margin) - r.right,
        r.top - (view.bottom + margin),
        (view.top - margin) - r.bottom);
    if (Math.abs(outside) <= slack) {
      return;
    }
    var shouldCull = outside > 0;
    if (shouldCull !== E2E.isCulled(block)) {
      problems.push(block.type + ' ' + block.id + ' culled=' + E2E.isCulled(block) +
          ' but is ' + Math.round(outside) + 'px ' + (shouldCull ? 'outside' : 'inside'));
    }
  });
  assert.deepEqual(problems, [], 'culling should match what is on screen');
};

/** Move a top-level block to (x, y) using the same convention as makeBlock. */
E2E.placeAt = function(block, x, y) {
  var xy = block.getRelativeToSurfaceXY();
  block.moveBy((E2E.RTL ? -x : x) - xy.x, y - xy.y);
};
