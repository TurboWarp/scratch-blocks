/**
 * @fileoverview Checkboxes for boolean inputs.
 */
import Blockly from '../core/blockly_namespace.js';
import '../core/blocks.js';
import '../core/constants.js';

Blockly.Blocks['checkbox'] = {
  /**
   * Block for checkbox input
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_checkbox",
          "name": "CHECKBOX"
        }
      ],
      "output": null,
      "outputShape": Blockly.OUTPUT_SHAPE_HEXAGONAL
    });
  }
};