/**
 * @license
 * Visual Blocks Editor
 *
 * Copyright 2011 Google Inc.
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

/**
 * @fileoverview Toolbox from whence to create blocks.
 * @author fraser@google.com (Neil Fraser)
 */

import goog from '../closure-library/closure/goog/base.js';
import Blockly from './blockly_namespace.js';
import './constants.js';
import './ui_events.js';
import './flyout_horizontal.js';
import './touch.js';
import './flyout_vertical.js';
import '../closure-library/closure/goog/dom/dom.js';
import '../closure-library/closure/goog/dom/tagname.js';
import '../closure-library/closure/goog/events/events.js';
import '../closure-library/closure/goog/events/browserfeature.js';
import '../closure-library/closure/goog/math/rect.js';
import '../closure-library/closure/goog/style/style.js';
import '../closure-library/closure/goog/string/string.js';

/**
 * Class for a Toolbox.
 * Creates the toolbox's DOM.
 * @param {!Blockly.Workspace} workspace The workspace in which to create new
 *     blocks.
 * @constructor
 */
Blockly.Toolbox = function(workspace) {
  /**
   * @type {!Blockly.Workspace}
   * @private
   */
  this.workspace_ = workspace;

  /**
   * Whether toolbox categories should be represented by icons instead of text.
   * @type {boolean}
   * @private
   */
  this.iconic_ = false;

  /**
   * Is RTL vs LTR.
   * @type {boolean}
   */
  this.RTL = workspace.options.RTL;

  /**
   * Whether the toolbox should be laid out horizontally.
   * @type {boolean}
   * @private
   */
  this.horizontalLayout_ = workspace.options.horizontalLayout;

  /**
   * Position of the toolbox and flyout relative to the workspace.
   * @type {number}
   */
  this.toolboxPosition = workspace.options.toolboxPosition;

};

Blockly.Toolbox.TWO_COLUMNS = false;

/**
 * Width of the toolbox, which changes only in vertical layout.
 * This is the sum of the width of the flyout (250) and the category menu (60).
 * @type {number}
 */
Blockly.Toolbox.prototype.width = 310;

/**
 * Height of the toolbox, which changes only in horizontal layout.
 * @type {number}
 */
Blockly.Toolbox.prototype.height = 0;

Blockly.Toolbox.prototype.selectedItem_ = null;

/**
 * Initializes the toolbox.
 */
Blockly.Toolbox.prototype.init = function() {
  var workspace = this.workspace_;
  var svg = this.workspace_.getParentSvg();

  /**
   * HTML container for the Toolbox menu.
   * @type {Element}
   */
  this.HtmlDiv =
      goog.dom.createDom(goog.dom.TagName.DIV, 'blocklyToolboxDiv' + (Blockly.Toolbox.TWO_COLUMNS ? ' blocklyToolboxDivColumns' : ''));
  this.HtmlDiv.setAttribute('dir', workspace.RTL ? 'RTL' : 'LTR');
  svg.parentNode.insertBefore(this.HtmlDiv, svg);

  // Clicking on toolbox closes popups.
  Blockly.bindEventWithChecks_(this.HtmlDiv, 'pointerdown', this,
    function(e) {
      // Cancel any gestures in progress.
      this.workspace_.cancelCurrentGesture();
      if (Blockly.utils.isRightButton(e) || e.target == this.HtmlDiv) {
        // Close flyout.
        Blockly.hideChaff(false);
      } else {
        // Just close popups.
        Blockly.hideChaff(true);

        if (Blockly.Toolbox.CATEGORY_DRAG_ENABLED) {
          // Category drag. Only change if the mouse is down long enough.
          const longPressTimer = setTimeout(() => {
            this.handleCategoryDrag(e);
          }, Blockly.Toolbox.CATEGORY_DRAGGER_TIMER);
          const cancel = () => {
            clearTimeout(longPressTimer);
            document.removeEventListener('pointerup', cancel);
            document.removeEventListener('pointercancel', cancel);
            document.removeEventListener('pointerleave', cancel);
          };

          // Cleanup.
          document.addEventListener('pointerup', cancel, { once: true });
          document.addEventListener('pointercancel', cancel, { once: true });
          document.addEventListener('pointerleave', cancel, { once: true });
        }
      }

      Blockly.Touch.clearTouchIdentifier(); // Don't block future drags.
    }, /*opt_noCaptureIdentifier*/ false, /*opt_noPreventDefault*/ true);

  this.createFlyout_();
  this.categoryMenu_ = new Blockly.Toolbox.CategoryMenu(this, this.HtmlDiv);
  this.populate_(workspace.options.languageTree);
  this.position();
};

/**
 * Dispose of this toolbox.
 */
Blockly.Toolbox.prototype.dispose = function() {
  this.flyout_.dispose();
  this.categoryMenu_.dispose();
  this.categoryMenu_ = null;
  goog.dom.removeNode(this.HtmlDiv);
  this.workspace_ = null;
  this.lastCategory_ = null;
};

/**
 * Create and configure a flyout based on the main workspace's options.
 * @private
 */
Blockly.Toolbox.prototype.createFlyout_ = function() {
  var workspace = this.workspace_;

  var options = {
    disabledPatternId: workspace.options.disabledPatternId,
    parentWorkspace: workspace,
    RTL: workspace.RTL,
    oneBasedIndex: workspace.options.oneBasedIndex,
    horizontalLayout: workspace.horizontalLayout,
    toolboxPosition: workspace.options.toolboxPosition,
    stackGlowFilterId: workspace.options.stackGlowFilterId,
    pathToMedia: workspace.options.pathToMedia
  };

  if (workspace.horizontalLayout) {
    this.flyout_ = new Blockly.HorizontalFlyout(options);
  } else {
    this.flyout_ = new Blockly.VerticalFlyout(options);
  }
  this.flyout_.setParentToolbox(this);

  goog.dom.insertSiblingAfter(
      this.flyout_.createDom('svg'), this.workspace_.getParentSvg());
  this.flyout_.init(workspace);
};

/**
 * Fill the toolbox with categories and blocks.
 * @param {!Node} newTree DOM tree of blocks.
 * @private
 */
Blockly.Toolbox.prototype.populate_ = function(newTree) {
  this.categoryMenu_.populate(newTree);
  this.showAll_();
  this.setSelectedItem(this.categoryMenu_.categories_[0], false);
};

/**
 * Show all blocks for all categories in the flyout
 * @private
 */
Blockly.Toolbox.prototype.showAll_ = function() {
  var allContents = [];
  for (var i = 0; i < this.categoryMenu_.categories_.length; i++) {
    var category = this.categoryMenu_.categories_[i];

    // create a label node to go at the top of the category
    var labelString = '<xml><label text="' + goog.string.htmlEscape(category.name_) + '"' +
      ' id="' + goog.string.htmlEscape(category.id_) + '"' +
      ' category-label="true"' +
      ' showStatusButton="' + goog.string.htmlEscape(category.showStatusButton_) + '"' +
      ' web-class="categoryLabel">' +
      '</label></xml>';
    var labelXML = Blockly.Xml.textToDom(labelString);

    allContents.push(labelXML.firstChild);

    allContents = allContents.concat(category.getContents());
  }
  this.flyout_.show(allContents);
};

/**
 * Get the width of the toolbox.
 * @return {number} The width of the toolbox.
 */
Blockly.Toolbox.prototype.getWidth = function() {
  return this.width;
};

/**
 * Get the height of the toolbox, not including the block menu.
 * @return {number} The height of the toolbox.
 */
Blockly.Toolbox.prototype.getHeight = function() {
  return this.categoryMenu_ ? this.categoryMenu_.getHeight() : 0;
};

/**
 * Move the toolbox to the edge.
 */
Blockly.Toolbox.prototype.position = function() {
  var treeDiv = this.HtmlDiv;
  if (!treeDiv) {
    // Not initialized yet.
    return;
  }
  var svg = this.workspace_.getParentSvg();
  var svgSize = Blockly.svgSize(svg);
  if (this.horizontalLayout_) {
    treeDiv.style.left = '0';
    treeDiv.style.height = 'auto';
    treeDiv.style.width = svgSize.width + 'px';
    this.height = treeDiv.offsetHeight;
    if (this.toolboxPosition == Blockly.TOOLBOX_AT_TOP) {  // Top
      treeDiv.style.top = '0';
    } else {  // Bottom
      treeDiv.style.bottom = '0';
    }
  } else {
    if (this.toolboxPosition == Blockly.TOOLBOX_AT_RIGHT) {  // Right
      treeDiv.style.right = '0';
    } else {  // Left
      treeDiv.style.left = '0';
    }
    if (Blockly.Toolbox.TWO_COLUMNS) {
      treeDiv.style.width = this.width + "px";
      treeDiv.style.height = this.getHeight() + "px";
    } else {
      treeDiv.style.width = null;
      treeDiv.style.height = '100%';
    }
  }
  this.flyout_.position();
};

/**
 * Unhighlight any previously specified option.
 */
Blockly.Toolbox.prototype.clearSelection = function() {
  this.setSelectedItem(null);
};

/**
 * Adds a style on the toolbox. Usually used to change the cursor.
 * @param {string} style The name of the class to add.
 * @package
 */
Blockly.Toolbox.prototype.addStyle = function(style) {
  Blockly.utils.addClass(/** @type {!Element} */ (this.HtmlDiv), style);
};

/**
 * Removes a style from the toolbox. Usually used to change the cursor.
 * @param {string} style The name of the class to remove.
 * @package
 */
Blockly.Toolbox.prototype.removeStyle = function(style) {
  Blockly.utils.removeClass(/** @type {!Element} */ (this.HtmlDiv), style);
};

/**
 * Return the deletion rectangle for this toolbox.
 * @return {goog.math.Rect} Rectangle in which to delete.
 */
Blockly.Toolbox.prototype.getClientRect = function() {
  if (!this.HtmlDiv) {
    return null;
  }

  // If not an auto closing flyout, always use the (larger) flyout client rect
  if (!this.flyout_.autoClose) {
    return this.flyout_.getClientRect();
  }

  // BIG_NUM is offscreen padding so that blocks dragged beyond the toolbox
  // area are still deleted.  Must be smaller than Infinity, but larger than
  // the largest screen size.
  var BIG_NUM = 10000000;
  var toolboxRect = this.HtmlDiv.getBoundingClientRect();

  var x = toolboxRect.left;
  var y = toolboxRect.top;
  var width = toolboxRect.width;
  var height = toolboxRect.height;

  return new goog.math.Rect(x, y, width, height);
};

/**
 * Update the flyout's contents without closing it.  Should be used in response
 * to a change in one of the dynamic categories, such as variables or
 * procedures.
 */
Blockly.Toolbox.prototype.refreshSelection = function() {
  this.showAll_();
};

/**
 * @return {Blockly.Toolbox.Category} the currently selected category.
 */
Blockly.Toolbox.prototype.getSelectedItem = function() {
  return this.selectedItem_;
};

/**
 * @return {string} The name of the currently selected category.
 */
Blockly.Toolbox.prototype.getSelectedCategoryName = function() {
  return this.selectedItem_.name_;
};

/**
 * @return {string} The id of the currently selected category.
 * @public
 */
Blockly.Toolbox.prototype.getSelectedCategoryId = function() {
  return this.selectedItem_.id_;
};

/**
 * @return {number} The distance flyout is scrolled below the top of the currently
 * selected category.
 */
Blockly.Toolbox.prototype.getCategoryScrollOffset = function() {
  var categoryPos = this.getCategoryPositionById(this.getSelectedCategoryId());
  return this.flyout_.getScrollPos() - categoryPos;
};

/**
 * Get the position of a category by name.
 * @param  {string} name The name of the category.
 * @return {number} The position of the category.
 */
Blockly.Toolbox.prototype.getCategoryPositionByName = function(name) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (name === scrollPositions[i].categoryName) {
      return scrollPositions[i].position;
    }
  }
};

/**
 * Get the position of a category by id.
 * @param  {string} id The id of the category.
 * @return {number} The position of the category.
 * @public
 */
Blockly.Toolbox.prototype.getCategoryPositionById = function(id) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (id === scrollPositions[i].categoryId) {
      return scrollPositions[i].position;
    }
  }
};

/**
 * Get the length of a category by name.
 * @param  {string} name The name of the category.
 * @return {number} The length of the category.
 */
Blockly.Toolbox.prototype.getCategoryLengthByName = function(name) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (name === scrollPositions[i].categoryName) {
      return scrollPositions[i].length;
    }
  }
};

/**
 * Get the length of a category by id.
 * @param  {string} id The id of the category.
 * @return {number} The length of the category.
 * @public
 */
Blockly.Toolbox.prototype.getCategoryLengthById = function(id) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (id === scrollPositions[i].categoryId) {
      return scrollPositions[i].length;
    }
  }
};

/**
 * Set the scroll position of the flyout.
 * @param {number} pos The position to set.
 */
Blockly.Toolbox.prototype.setFlyoutScrollPos = function(pos) {
  this.flyout_.setScrollPos(pos);
};


/**
 * Set the currently selected category.
 * @param {Blockly.Toolbox.Category} item The category to select.
 * @param {boolean=} opt_shouldScroll Whether to scroll to the selected category. Defaults to true.
 */
Blockly.Toolbox.prototype.setSelectedItem = function(item, opt_shouldScroll) {
  if (typeof opt_shouldScroll === 'undefined') {
    opt_shouldScroll = true;
  }
  if (this.selectedItem_) {
    // They selected a different category but one was already open.  Close it.
    this.selectedItem_.setSelected(false);
  }
  this.selectedItem_ = item;
  if (this.selectedItem_ != null) {
    this.selectedItem_.setSelected(true);
    // Scroll flyout to the top of the selected category
    var categoryId = item.id_;
    if (opt_shouldScroll) {
      this.scrollToCategoryById(categoryId);
    }
  }
};

/**
 * Select and scroll to a category by name.
 * @param {string} name The name of the category to select and scroll to.
 */
Blockly.Toolbox.prototype.setSelectedCategoryByName = function(name) {
  this.selectCategoryByName(name);
  this.scrollToCategoryByName(name);
};

/**
 * Select and scroll to a category by id.
 * @param {string} id The id of the category to select and scroll to.
 * @public
 */
Blockly.Toolbox.prototype.setSelectedCategoryById = function(id) {
  this.selectCategoryById(id);
  this.scrollToCategoryById(id);
};

/**
 * Scroll to a category by name.
 * @param {string} name The name of the category to scroll to.
 * @package
 */
Blockly.Toolbox.prototype.scrollToCategoryByName = function(name) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (name === scrollPositions[i].categoryName) {
      this.flyout_.setVisible(true);
      this.flyout_.scrollTo(scrollPositions[i].position);
      return;
    }
  }
};

/**
 * Scroll to a category by id.
 * @param {string} id The id of the category to scroll to.
 * @public
 */
Blockly.Toolbox.prototype.scrollToCategoryById = function(id) {
  var scrollPositions = this.flyout_.categoryScrollPositions;
  for (var i = 0; i < scrollPositions.length; i++) {
    if (id === scrollPositions[i].categoryId) {
      this.flyout_.setVisible(true);
      this.flyout_.scrollTo(scrollPositions[i].position);
      return;
    }
  }
};

/**
 * Get a category by its index.
 * @param  {number} index The index of the category.
 * @return {Blockly.Toolbox.Category} the category, or null if there are no categories.
 * @package
 */
Blockly.Toolbox.prototype.getCategoryByIndex = function(index) {
  if (!this.categoryMenu_.categories_) return null;
  return this.categoryMenu_.categories_[index];
};

/**
 * Select a category by name.
 * @param {string} name The name of the category to select.
 * @package
 */
Blockly.Toolbox.prototype.selectCategoryByName = function(name) {
  for (var i = 0; i < this.categoryMenu_.categories_.length; i++) {
    var category = this.categoryMenu_.categories_[i];
    if (name === category.name_) {
      this.selectedItem_.setSelected(false);
      this.selectedItem_ = category;
      this.selectedItem_.setSelected(true);
    }
  }
};

/**
 * Select a category by id.
 * @param {string} id The id of the category to select.
 * @package
 */
Blockly.Toolbox.prototype.selectCategoryById = function(id) {
  for (var i = 0; i < this.categoryMenu_.categories_.length; i++) {
    var category = this.categoryMenu_.categories_[i];
    if (id === category.id_) {
      this.selectedItem_.setSelected(false);
      this.selectedItem_ = category;
      this.selectedItem_.setSelected(true);
    }
  }
};

/**
 * Wrapper function for calling setSelectedItem from a touch handler.
 * @param {Blockly.Toolbox.Category} item The category to select.
 * @return {function} A function that can be passed to bindEvent.
 */
Blockly.Toolbox.prototype.setSelectedItemFactory = function(item) {
  var selectedItem = item;
  return function() {
    if (!this.workspace_.isDragging()) {
      this.setSelectedItem(selectedItem);
      Blockly.Touch.clearTouchIdentifier();
    }
  };
};

/**
 * Handles a category drag & reorder.
 * @param {MouseDownEvent} event Mouse down event.
 */
Blockly.Toolbox.prototype.handleCategoryDrag = function (event) {
  var DROP_MARGIN = 100;

  var targetCategory = event.target.closest(`div[class="scratchCategoryMenuRow"]`);
  var targetBlocklyCategory = this.categoryMenu_.categories_.find((c) => c.parentHtml_ === targetCategory);
  if (!targetCategory || !targetBlocklyCategory) return;

  var categoryList = this.HtmlDiv.querySelectorAll(`div[class*="scratchCategoryMenuRow"]`);

  var rect = targetCategory.getBoundingClientRect();
  var generalHeight = rect.height;
  var offsetX = event.clientX - rect.left;
  var offsetY = event.clientY - rect.top;

  var dragger = targetCategory.cloneNode(true);
  dragger.classList.add('scratchCategoryDragItem');
  dragger.style.left = rect.left + 'px';
  dragger.style.top = rect.top + 'px';
  dragger.dataset.dragger = true;
  document.body.appendChild(dragger);

  targetCategory.style.opacity = 0.5;

  var dropTarget = null;

  var onMouseMove = (moveEvent) => {
    /* drag visual */
    dragger.style.left = `${moveEvent.clientX - offsetX}px`;
    dragger.style.top = `${moveEvent.clientY - offsetY}px`;
 
    // Auto scroll if dragger is near the top/bottom of the list.
    var scrollZoneSize = 40;
    var bounds = this.HtmlDiv.getBoundingClientRect();

    if (moveEvent.clientY < bounds.top + scrollZoneSize) {
      this.HtmlDiv.scrollTop -= 4;
    } else if (moveEvent.clientY > bounds.bottom - scrollZoneSize) {
      this.HtmlDiv.scrollTop += 4;
    }

    // Check if we are near any category. If so, bump down
    // every category below the dragger.
    var target;
    for (var category of categoryList) {
      if (category === targetCategory) continue;

      var catRect = category.getBoundingClientRect();
      var midpointY = catRect.top + catRect.height / 2;
      var midpointX = catRect.left + catRect.width / 2;

      var xDist = Math.abs(moveEvent.clientX - midpointX);
      var yCheck = moveEvent.clientY < midpointY;
      if (yCheck && xDist < DROP_MARGIN) {
        target = category;
        break;
      }
    }

    for (var category of categoryList) {
      category.style.transform = '';
    }

    if (target) {
      dropTarget = target;
      var shifter = target;
      while (shifter) {
        if (shifter === targetCategory) return;

        shifter.style.transform = `translateY(${generalHeight}px)`;
        shifter = shifter.nextSibling;
      }
    } else {
      dropTarget = null;
    }
  };

  var onMouseUp = () => {
    /* cleanup */
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);

    for (var category of categoryList) {
      category.style.transform = '';
    }

    targetCategory.style.opacity = '';
    dragger.remove();

    // If the category drag was valid, move the category.
    if (dropTarget) {
      targetCategory.parentNode.insertBefore(targetCategory, dropTarget);

      var categories = this.categoryMenu_.categories_
      var targetCategoryIndex = categories.indexOf(targetBlocklyCategory);

      Blockly.Toolbox.CATEGORY_ORDERING = [];
      for (const category of this.HtmlDiv.firstElementChild.childNodes) {
        var blocklyCategory = this.categoryMenu_.categories_.find((c) => c.parentHtml_ === category);
        if (blocklyCategory) {
          Blockly.Toolbox.CATEGORY_ORDERING.push(blocklyCategory.id_);
        }
      }

      setTimeout(() => {
        Blockly.Toolbox.categoryReorderCallback();
        this.setSelectedCategoryById(targetBlocklyCategory.id_);
      }, 100);
    }
  };

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);
};

/**
 * If true, categories can be dragged and reordered.
 */
Blockly.Toolbox.CATEGORY_DRAG_ENABLED = true;

/**
 * The minimum amount of press time for a category clicked to be considered a drag.
 */
Blockly.Toolbox.CATEGORY_DRAGGER_TIMER = 500; // in MS

/**
 * Overrides the default category ordering with the items in this array.
 * Each item is a category ID.
 */
Blockly.Toolbox.CATEGORY_ORDERING = [];

Blockly.Toolbox.categoryReorderCallback = function () {
  alert('Editor must be override Blockly.Toolbox.categoryReorderCallback');
};

/* If true, string-operator blocks are merged into the operators category. */
Blockly.Toolbox.OPERATOR_STRING_MERGE = false;

// Category menu
/**
 * Class for a table of category titles that will control which category is
 * displayed.
 * @param {Blockly.Toolbox} parent The toolbox that owns the category menu.
 * @param {Element} parentHtml The containing html div.
 * @constructor
 */
Blockly.Toolbox.CategoryMenu = function(parent, parentHtml) {
  this.parent_ = parent;
  this.height_ = 0;
  this.parentHtml_ = parentHtml;
  this.createDom();
  this.categories_ = [];
};

/**
 * @return {number} the height of the category menu.
 */
Blockly.Toolbox.CategoryMenu.prototype.getHeight = function() {
  return this.height_;
};

/**
 * Create the DOM for the category menu.
 */
Blockly.Toolbox.CategoryMenu.prototype.createDom = function() {
  this.table = goog.dom.createDom('div', this.parent_.horizontalLayout_ ?
    'scratchCategoryMenuHorizontal' : 'scratchCategoryMenu');
  this.parentHtml_.appendChild(this.table);
};

/**
 * Fill the toolbox with categories and blocks by creating a new
 * {Blockly.Toolbox.Category} for every category tag in the toolbox xml.
 * @param {Node} domTree DOM tree of blocks, or null.
 */
Blockly.Toolbox.CategoryMenu.prototype.populate = function(domTree) {
  if (!domTree) {
    return;
  }

  // Remove old categories
  this.dispose();
  this.createDom();

  var categories = [];
  // Find actual categories from the DOM tree.
  for (var i = 0, child; child = domTree.childNodes[i]; i++) {
    if (!child.tagName || child.tagName.toUpperCase() != 'CATEGORY') {
      continue;
    }
    categories.push(child);
  }

  // Reorder categories if specified ordering is provided.
  if (Blockly.Toolbox.CATEGORY_ORDERING.length) {
    categories.sort((a, b) => {
      const aIndex = Blockly.Toolbox.CATEGORY_ORDERING.indexOf(a.getAttribute('id'));
      const bIndex = Blockly.Toolbox.CATEGORY_ORDERING.indexOf(b.getAttribute('id'));

      return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
    });
  }

  // Create a single column of categories
  for (var i = 0; i < categories.length; i++) {
    var child = categories[i];
    var row = goog.dom.createDom('div', 'scratchCategoryMenuRow');
    this.table.appendChild(row);
    if (child) {
      this.categories_.push(new Blockly.Toolbox.Category(this, row,
          child));
    }
  }
  this.height_ = Blockly.Toolbox.TWO_COLUMNS ? Math.min(this.table.offsetHeight, 250) : this.table.offsetHeight;
};

/**
 * Dispose of this Category Menu and all of its children.
 */
Blockly.Toolbox.CategoryMenu.prototype.dispose = function() {
  for (var i = 0, category; category = this.categories_[i]; i++) {
    category.dispose();
  }
  this.categories_ = [];
  if (this.table) {
    goog.dom.removeNode(this.table);
    this.table = null;
  }
};


// Category
/**
 * Class for the data model of a category in the toolbox.
 * @param {Blockly.Toolbox.CategoryMenu} parent The category menu that owns this
 *     category.
 * @param {Element} parentHtml The containing html div.
 * @param {Node} domTree DOM tree of blocks.
 * @constructor
 */
Blockly.Toolbox.Category = function(parent, parentHtml, domTree) {
  this.parent_ = parent;
  this.parentHtml_ = parentHtml;
  this.name_ = domTree.getAttribute('name');
  this.id_ = domTree.getAttribute('id');
  this.setColour(domTree);
  this.custom_ = domTree.getAttribute('custom');
  this.iconURI_ = domTree.getAttribute('iconURI');
  this.showStatusButton_ = domTree.getAttribute('showStatusButton');
  this.contents_ = [];
  this.blockCount_ = 0;
  if (!this.custom_) {
    this.parseContents_(domTree);
  }
  this.createDom();
};

/**
 * Dispose of this category and all of its contents.
 */
Blockly.Toolbox.Category.prototype.dispose = function() {
  if (this.item_) {
    goog.dom.removeNode(this.item_);
    this.item = null;
  }
  this.parent_ = null;
  this.parentHtml_ = null;
  this.contents_ = null;
};

/**
 * Used to determine the css classes for the menu item for this category
 * based on its current state.
 * @private
 * @param {boolean=} selected Indication whether the category is currently selected.
 * @return {string} The css class names to be applied, space-separated.
 */
Blockly.Toolbox.Category.prototype.getMenuItemClassName_ = function(selected) {
  var classNames = [
    'scratchCategoryMenuItem',
    'scratchCategoryId-' + this.id_,
  ];
  if (selected) {
    classNames.push('categorySelected');
  }
  return classNames.join(' ');
};

/**
 * Create the DOM for a category in the toolbox.
 */
Blockly.Toolbox.Category.prototype.createDom = function() {
  var toolbox = this.parent_.parent_;
  this.item_ = goog.dom.createDom('div',
      {'class': this.getMenuItemClassName_()});
  this.label_ = goog.dom.createDom('div',
      {'class': 'scratchCategoryMenuItemLabel'},
      Blockly.utils.replaceMessageReferences(this.name_));
  if (Blockly.Toolbox.Category.SHOW_BLOCK_COUNT) {
    this.createCounter();
  }

  if (this.iconURI_) {
    this.bubble_ = goog.dom.createDom('div',
        {'class': 'scratchCategoryItemIcon'});
    this.bubble_.style.backgroundImage = 'url(' + this.iconURI_ + ')';
  } else {
    this.bubble_ = goog.dom.createDom('div',
        {'class': 'scratchCategoryItemBubble'});
    this.bubble_.style.backgroundColor = this.colour_;
    this.bubble_.style.borderColor = this.secondaryColour_;
  }
  this.item_.appendChild(this.bubble_);
  this.item_.appendChild(this.label_);
  if (Blockly.Toolbox.Category.SHOW_BLOCK_COUNT && this.id_ !== "pins") {
    this.item_.appendChild(this.counter_);
  }

  this.parentHtml_.appendChild(this.item_);
  Blockly.bindEvent_(
      this.item_, 'mouseup', toolbox, toolbox.setSelectedItemFactory(this));
};

/**
 * Set the selected state of this category.
 * @param {boolean} selected Whether this category is selected.
 */
Blockly.Toolbox.Category.prototype.setSelected = function(selected) {
  this.item_.className = this.getMenuItemClassName_(selected);
};

/**
 * Updates the block counter value of this category.
 */
Blockly.Toolbox.Category.prototype.updateCountLabel = function() {
  if (this.blockCount_ < 0) {
    // Shouldn't happen.
    this.blockCount_ = 0;
  }

  if (Blockly.Toolbox.Category.SHOW_BLOCK_COUNT) {
    // Of course we can disable this function entirely if the count feature is off,
    // but we want to keep a reliable track of blocks in case the feature is ever
    // turned on midway through a development session
    this.counterText_.textContent = this.blockCount_;
  }
};

/**
 * Adds a block counter to this category.
 * @param {Boolean} opt_append If true, will manually append the counter.
 */
Blockly.Toolbox.Category.prototype.createCounter = function(opt_append) {
  if (this.id_ === "pins") return;

  var fallbackColor = Blockly.Block.colourModifier(Blockly.Colours.pen);

  this.counter_ = goog.dom.createDom('div', {'class': 'scratchCategoryCounterDiv'});
  this.counterText_ = goog.dom.createDom('span', {'class': 'scratchCategoryCounter'});
  this.counterText_.style.backgroundColor = this.colour_ === '#000000' ? fallbackColor[0] : this.colour_;
  this.counterText_.style.border = `solid 1px ${this.secondaryColour_ === '#000000' ? fallbackColor[2] : this.secondaryColour_}`;
  this.counterText_.style.color = this.textColour_;
  this.counterText_.textContent = this.blockCount_;
  this.counter_.appendChild(this.counterText_);

  if (opt_append) {
    this.item_.appendChild(this.counter_);
  }
};

/**
 * Removes the block counter of this category.
 */
Blockly.Toolbox.Category.prototype.removeCounter = function() {
  if (this.counter_) {
    // We dont want to reset blockCount in case its added again.
    this.counter_.remove();
  }
};

/**
 * Set the contents of this category from DOM.
 * @param {Node} domTree DOM tree of blocks.
 * @constructor
 */
Blockly.Toolbox.Category.prototype.parseContents_ = function(domTree) {
  for (var i = 0, child; child = domTree.childNodes[i]; i++) {
    if (!child.tagName) {
      // Skip
      continue;
    }
    switch (child.tagName.toUpperCase()) {
      case 'BLOCK':
      case 'SHADOW':
      case 'LABEL':
      case 'BUTTON':
      case 'SEP':
      case 'TEXT':
        this.contents_.push(child);
        break;
      default:
        break;
    }
  }
};

/**
 * Get the contents of this category.
 * @return {!Array|string} xmlList List of blocks to show, or a string with the
 *     name of a custom category.
 */
Blockly.Toolbox.Category.prototype.getContents = function() {
  return this.custom_ ? this.custom_ : this.contents_;
};

/**
 * Set the colour of the category's background from a DOM node.
 * @param {Node} node DOM node with "colour" and "secondaryColour" attribute.
 *     Colours are a hex string or hue on a colour wheel (0-360).
 */
Blockly.Toolbox.Category.prototype.setColour = function(node) {
  this.textColour_ = Blockly.Block.textColourModifier(node.getAttribute('textColour') || '#fff');
  var colour = node.getAttribute('colour');
  if (goog.isString(colour)) {
    if (!colour.match(/^#[0-9a-fA-F]{6,8}$/)) {
      colour = Blockly.hueToRgb(colour);
    }
    let colours = Blockly.Block.colourModifier(colour);
    this.colour_ = colours[0];
    this.secondaryColour_ = colours[2];
    this.hasColours_ = true;
  } else {
    this.colour_ = '#000000';
    this.secondaryColour_ = '#000000';
  }
};

/** If true, will display a block counter. */
Blockly.Toolbox.Category.SHOW_BLOCK_COUNT = false;

/**
 * Map storing 'quirky' blocks whose category/opcode don't directly
 * point to a toolbox category.
 * @type {Map<Blockly.Block.id, string}
*/
Blockly.Toolbox.Category.QUIRKY_BLOCKS = new Map();

/**
 * Gets a block's category id. Resolves any weird quirkyness.
 * @param {Blockly.Block} block Workspace block.
 * @returns {String} Category Id.
 */
Blockly.Toolbox.Category.getBlockCategoryIdQuirky = function (block) {
  // Resolve weird category quirks from special blocks.
  var categoryOrigin = block.category_;
  var opcodeOrigin = block.type.split('_')[0];

  switch (opcodeOrigin) {
    case 'event':
      opcodeOrigin = 'events';
      Blockly.Toolbox.Category.QUIRKY_BLOCKS.set(block.id, opcodeOrigin);
      break;
    case 'operator':
      if (Blockly.Toolbox.OPERATOR_STRING_MERGE) {
        opcodeOrigin = 'operators';
      } else {
        opcodeOrigin = categoryOrigin === Blockly.Categories.operatorsStrings ? 'strings' : 'operators';
      }

      Blockly.Toolbox.Category.QUIRKY_BLOCKS.set(block.id, opcodeOrigin);
      break;
    case 'data':
      opcodeOrigin = categoryOrigin === Blockly.Categories.data ? 'variables' : 'lists';
      Blockly.Toolbox.Category.QUIRKY_BLOCKS.set(block.id, opcodeOrigin);
      break;
    case 'procedures':
    case 'argument':
      opcodeOrigin = 'myBlocks';
      Blockly.Toolbox.Category.QUIRKY_BLOCKS.set(block.id, opcodeOrigin);
      break;
  }

  return opcodeOrigin;
};

/**
 * Updates the corresponding category block counter after a Blockly event.
 * 
 * @param {Blockly.Events} event The event emitted by the workspace.
 * @param {Blockly.Workspace} workspace The workspace this event was trigged in.
 */
Blockly.Toolbox.Category.blockCounterDispatcher = function(event, workspace) {
  // Slight delay as the toolbox could be refreshed
  setTimeout(() => {
    if (event.type === Blockly.Events.CREATE) {
      var categories = workspace.getToolbox().categoryMenu_.categories_;

      for (let i = 0; i < event.ids.length; i++) {
        var block = workspace.getBlockById(event.ids[i]);
        if (block && !block.isShadow() && !block.canDragDuplicate()) {
          var opcodeOrigin = Blockly.Toolbox.Category.getBlockCategoryIdQuirky(block);
          var sourceCategory = categories.find((c) => c.id_ === opcodeOrigin);

          if (sourceCategory) {
            sourceCategory.blockCount_++;
            sourceCategory.updateCountLabel();
          }
        }
      }
    } else if (event.type === Blockly.Events.DELETE) {
      var categories = workspace.getToolbox().categoryMenu_.categories_;

      // We cant reliably get the block info from the workspace as the block
      // could already be removed from the DB. Sneakily check XML, which also
      // removes the need to check for quirkiness.
      var deletedBlocks = [event.oldXml, ...event.oldXml.querySelectorAll('block')];
      for (let i = 0; i < deletedBlocks.length; i++) {
        var xml = deletedBlocks[i];
        var id = xml.getAttribute('id');

        if (xml.nodeName === 'SHADOW') {
          // This block was moved into an input of another, or
          // some other weird edge case happened. Either way ignore.
          continue;
        }

        var sourceCategoryId;
        var sourceCategory;
        var isQuirky = Blockly.Toolbox.Category.QUIRKY_BLOCKS.has(id);
        if (isQuirky) {
          // Block was already deleted from workspace, we must use a cache.
          sourceCategoryId = Blockly.Toolbox.Category.QUIRKY_BLOCKS.get(id);
          Blockly.Toolbox.Category.QUIRKY_BLOCKS.delete(id);
        } else {
          sourceCategoryId = xml.getAttribute('type').split('_')[0];
        }

        sourceCategory = categories.find((c) => c.id_ === sourceCategoryId);
        if (sourceCategory && sourceCategoryId) {
          sourceCategory.blockCount_--;
          sourceCategory.updateCountLabel();
        }
      }
    }
  }, 100);
};
