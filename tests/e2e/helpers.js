'use strict';

const E2E = {};

E2E.RTL = !!window.E2E_RTL;

/**
 * Fake timers, installed for each test by the hooks at the bottom of this file.
 * Blockly looks these up on window at call time; mocha keeps its own references
 * to the real ones. Microtasks are not faked.
 */
E2E.clock = (() => {
  const FRAME_MS = 16;
  const real = {
    setTimeout: window.setTimeout,
    clearTimeout: window.clearTimeout,
    setInterval: window.setInterval,
    clearInterval: window.clearInterval,
    requestAnimationFrame: window.requestAnimationFrame,
    cancelAnimationFrame: window.cancelAnimationFrame,
    Date: window.Date
  };
  const RealDate = real.Date;
  const clock = {now: 0, installed: false};
  const timers = new Map();
  let nextId = 1;
  let nextSeq = 0;
  let startNow = 0;
  let startPerf = 0;

  const add = (callback, time, args, interval) => {
    if (typeof callback !== 'function') {
      throw new Error('E2E.clock only supports function callbacks');
    }
    const id = nextId++;
    timers.set(id, {id, callback, time, args, interval, seq: nextSeq++});
    return id;
  };

  const remove = id => {
    timers.delete(id);
  };

  const delayOf = ms => {
    const delay = Number(ms);
    return Number.isFinite(delay) && delay > 0 ? delay : 0;
  };

  const perfNow = () => startPerf + (clock.now - startNow);

  class FakeDate extends RealDate {
    constructor(...args) {
      if (args.length === 0) {
        super(clock.now);
      } else {
        super(...args);
      }
    }

    static now() {
      return clock.now;
    }
  }

  const fakes = {
    setTimeout: (callback, ms, ...args) => add(callback, clock.now + delayOf(ms), args, null),
    clearTimeout: remove,
    setInterval: (callback, ms, ...args) => {
      const delay = Math.max(delayOf(ms), 1);
      return add(callback, clock.now + delay, args, delay);
    },
    clearInterval: remove,
    requestAnimationFrame: callback => {
      const nextFrame = (Math.floor(clock.now / FRAME_MS) + 1) * FRAME_MS;
      return add(() => callback(perfNow()), nextFrame, [], null);
    },
    cancelAnimationFrame: remove,
    Date: FakeDate
  };

  clock.install = () => {
    if (clock.installed) {
      throw new Error('E2E.clock is already installed');
    }
    startNow = clock.now = RealDate.now();
    startPerf = performance.now();
    timers.clear();
    Object.assign(window, fakes);
    Object.defineProperty(performance, 'now', {value: perfNow, configurable: true, writable: true});
    clock.installed = true;
  };

  clock.uninstall = () => {
    Object.assign(window, real);
    delete performance.now;
    timers.clear();
    clock.installed = false;
  };

  clock.pending = () => timers.size;

  /** Run timers and frames in time order, including ones they schedule, until none are left. */
  clock.runAll = (limit = 10000) => {
    for (let count = 0; timers.size; count++) {
      if (count >= limit) {
        throw new Error(`Timers did not settle after ${limit} callbacks`);
      }
      let next = null;
      for (const timer of timers.values()) {
        if (!next || timer.time < next.time ||
            (timer.time === next.time && timer.seq < next.seq)) {
          next = timer;
        }
      }
      clock.now = Math.max(clock.now, next.time);
      if (next.interval === null) {
        timers.delete(next.id);
      } else {
        next.time += next.interval;
        next.seq = nextSeq++;
      }
      next.callback.apply(window, next.args);
    }
  };

  return clock;
})();

/**
 * Culling runs in a microtask after this returns, so await E2E.flushMicrotasks()
 * before checking what is on screen.
 */
E2E.runTimers = () => {
  E2E.clock.runAll();
};

E2E.flushMicrotasks = async () => {
  for (let i = 0; i < 3; i++) {
    await Promise.resolve();
  }
};

E2E.inject = (options = {}) => {
  const workspace = Blockly.inject('blocklyDiv', {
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
    },
    ...options
  });
  E2E.runTimers();
  return workspace;
};

E2E.dispose = workspace => {
  if (!workspace) {
    return;
  }
  // Finish animations etc. first, as a real page would.
  E2E.runTimers();
  workspace.currentGesture_?.cancel();
  Blockly.Touch.clearTouchIdentifier();
  workspace.dispose();
  Blockly.DropDownDiv.hideWithoutAnimation();
  Blockly.WidgetDiv.hide(true);
};

E2E.loadXml = (workspace, xmlText) => {
  const dom = Blockly.Xml.textToDom(xmlText);
  const ids = Blockly.Xml.domToWorkspace(dom, workspace);
  // Connections are enabled on a timeout.
  E2E.runTimers();
  return ids;
};

E2E.toXmlText = workspace => Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace));

E2E.centerOf = element => {
  const rect = element.getBoundingClientRect();
  return {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2};
};

/** A screen point on the block itself, not on a child block or field. */
E2E.grabPointOf = block => {
  const rect = block.svgPath_.getBoundingClientRect();
  const inset = 6 * block.workspace.scale;
  const x = block.RTL ? rect.right - inset : rect.left + inset;
  return {x, y: rect.top + inset};
};

E2E.mouse = (target, type, x, y, init = {}) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: x,
    clientY: y,
    button: 0,
    buttons: type === 'mouseup' ? 0 : 1,
    ...init
  });
  target.dispatchEvent(event);
  return event;
};

E2E.drag = async (target, start, dx, dy, {beforeUp} = {}) => {
  const steps = 6;
  E2E.mouse(target, 'mousedown', start.x, start.y);
  for (let i = 1; i <= steps; i++) {
    E2E.mouse(document, 'mousemove', start.x + dx * i / steps, start.y + dy * i / steps);
  }
  if (beforeUp) {
    await beforeUp();
  }
  E2E.mouse(document, 'mouseup', start.x + dx, start.y + dy);
  E2E.runTimers();
  await E2E.flushMicrotasks();
};

E2E.dragBlock = (block, dx, dy, hooks) => {
  const start = E2E.grabPointOf(block);
  return E2E.drag(block.svgPath_, start, dx, dy, hooks);
};

E2E.dragBlockTo = (block, x, y, hooks) => {
  const start = E2E.grabPointOf(block);
  return E2E.drag(block.svgPath_, start, x - start.x, y - start.y, hooks);
};

/** Where to drop a block's grab point to attach it below `block`. */
E2E.pointBelow = block => {
  const rect = block.svgPath_.getBoundingClientRect();
  const inset = 6 * block.workspace.scale;
  const x = block.RTL ? rect.right - inset : rect.left + inset;
  return {x, y: rect.bottom + inset - 2 * block.workspace.scale};
};

E2E.click = (target, point = E2E.centerOf(target)) => {
  E2E.mouse(target, 'mousedown', point.x, point.y);
  E2E.mouse(document, 'mouseup', point.x, point.y);
};

E2E.selectCategory = async (workspace, name) => {
  const toolbox = workspace.getToolbox();
  const category = toolbox.categoryMenu_.categories_.find(c =>
    Blockly.utils.replaceMessageReferences(c.name_) === name);
  if (!category) {
    throw new Error(`No category ${name}`);
  }
  toolbox.setSelectedItem(category);
  E2E.runTimers();
  await E2E.flushMicrotasks();
  return category;
};

E2E.flyoutBlock = (workspace, type) => {
  const block = workspace.getFlyout().getWorkspace().getTopBlocks(false)
      .find(b => b.type === type);
  if (!block) {
    throw new Error(`No flyout block ${type}`);
  }
  return block;
};

E2E.workspaceCenter = workspace => {
  const rect = workspace.getParentSvg().getBoundingClientRect();
  const flyoutWidth = workspace.getFlyout()?.getWidth() ?? 0;
  const toolboxWidth = workspace.getToolbox()?.getWidth() ?? 0;
  const left = rect.left + (E2E.RTL ? 0 : flyoutWidth + toolboxWidth);
  const right = rect.right - (E2E.RTL ? flyoutWidth + toolboxWidth : 0);
  return {x: (left + right) / 2, y: (rect.top + rect.bottom) / 2};
};

E2E.recordEvents = workspace => {
  const events = [];
  const listener = e => events.push(e);
  workspace.addChangeListener(listener);
  events.stop = () => workspace.removeChangeListener(listener);
  events.ofType = type => events.filter(e => e.type === type);
  return events;
};

E2E.flushEvents = () => {
  Blockly.Events.fireNow_();
};

E2E.isCulled = block => Blockly.utils.hasClass(block.getSvgRoot(), 'blocklyCulled');

E2E.isRendered = block => {
  for (let el = block.svgPath_; el && el.nodeType === Node.ELEMENT_NODE; el = el.parentNode) {
    if (getComputedStyle(el).display === 'none') {
      return false;
    }
  }
  return true;
};

E2E.cull = async workspace => {
  workspace.queueIntersectionCheck();
  await E2E.flushMicrotasks();
};

E2E.allIds = workspace => workspace.getAllBlocks().map(b => b.id);

E2E.assertUniqueIds = (ids, message = 'IDs should be unique') => {
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dupes, [], message);
};

E2E.stubAlert = () => {
  const original = window.alert;
  const calls = [];
  window.alert = message => calls.push(message);
  calls.restore = () => {
    window.alert = original;
  };
  return calls;
};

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

/** In RTL, x is mirrored so that positive x still points into the view. */
E2E.makeBlock = (workspace, type, x = 0, y = 0) => {
  const xml = E2E.BLOCK_XML[type] ?? `<block type="${type}"></block>`;
  const dom = Blockly.Xml.textToDom(`<xml>${xml}</xml>`).firstChild;
  const block = Blockly.Xml.domToBlock(dom, workspace);
  block.moveBy(E2E.RTL ? -x : x, y);
  E2E.runTimers();
  return block;
};

/**
 * Blocks far away in every direction, so the content area is big enough that
 * the scrollbars never clamp and scroll the view to follow a lone block.
 */
E2E.addAnchors = (workspace, distance = 20000) => {
  const anchors = [
    E2E.makeBlock(workspace, 'motion_xposition', -distance, -distance),
    E2E.makeBlock(workspace, 'motion_xposition', distance, distance)
  ];
  workspace.resizeContents();
  E2E.scrollTo(workspace, E2E.originX(workspace), 0);
  return anchors;
};

/** The workspace x at the left of the view when x=0 is at the start edge (right in RTL). */
E2E.originX = workspace =>
  (E2E.RTL ? -workspace.getMetrics().viewWidth / workspace.scale : 0);

/** Puts workspace point (wx, wy) at the top-left of the view. */
E2E.scrollTo = (workspace, wx, wy) => {
  const m = workspace.getMetrics();
  workspace.scrollbar.set(wx * workspace.scale - m.contentLeft, wy * workspace.scale - m.contentTop);
};

/** Works even when culled. */
E2E.scriptRect = block => {
  const root = block.getSvgRoot();
  const wasCulled = Blockly.utils.hasClass(root, 'blocklyCulled');
  Blockly.utils.removeClass(root, 'blocklyCulled');
  const rect = root.getBoundingClientRect();
  if (wasCulled) {
    Blockly.utils.addClass(root, 'blocklyCulled');
  }
  return rect;
};

/**
 * Every top-level script must be culled exactly when it is entirely outside the
 * SVG plus the glow margin. Scripts within `slack` pixels of that are skipped.
 */
E2E.assertCullingConsistent = (workspace, slack = 4) => {
  const view = workspace.getParentSvg().getBoundingClientRect();
  const margin = 12 * workspace.scale;
  const problems = [];
  for (const block of workspace.getTopBlocks(false)) {
    const r = E2E.scriptRect(block);
    const outside = Math.max(
        r.left - (view.right + margin),
        (view.left - margin) - r.right,
        r.top - (view.bottom + margin),
        (view.top - margin) - r.bottom);
    if (Math.abs(outside) <= slack) {
      continue;
    }
    const shouldCull = outside > 0;
    if (shouldCull !== E2E.isCulled(block)) {
      problems.push(`${block.type} ${block.id} culled=${E2E.isCulled(block)} but is ` +
          `${Math.round(outside)}px ${shouldCull ? 'outside' : 'inside'}`);
    }
  }
  assert.deepEqual(problems, [], 'culling should match what is on screen');
};

/** Same coordinates as makeBlock. */
E2E.placeAt = (block, x, y) => {
  const xy = block.getRelativeToSurfaceXY();
  block.moveBy((E2E.RTL ? -x : x) - xy.x, y - xy.y);
};

setup(() => {
  E2E.clock.install();
});

teardown(() => {
  try {
    E2E.runTimers();
  } finally {
    E2E.clock.uninstall();
  }
});
