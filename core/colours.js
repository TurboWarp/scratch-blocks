/**
 * @license
 * Visual Blocks Editor
 *
 * Copyright 2016 Massachusetts Institute of Technology
 * All rights reserved.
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

import goog from '../closure-library/closure/goog/base.js';
import Blockly from './blockly_namespace.js';

Blockly.Colours = {
  // SVG colours: these must be specificed in #RRGGBB style
  // To add an opacity, this must be specified as a separate property (for SVG fill-opacity)
  "motion": "#4C97FF",
  "looks": "#9966FF",
  "sounds": "#CF63CF",
  "control": "#FFAB19",
  "event": "#FFBF00",
  "sensing": "#5CB1D6",
  "pen": "#0FBD8C",
  "operators": "#59C059",
  "operators_strings": "#47c18a",
  "data": "#FF8C1A",
  "data_lists": "#FF661A",
  "more": "#FF6680",
  "addons": "#29BEB8",

  "text": "#FFFFFF",
  "workspace": "#F9F9F9",
  "toolboxHover": "#4C97FF",
  "toolboxSelected": "#e9eef2",
  "toolboxText": "#575E75",
  "blackText": "#575E75",
  "toolbox": "#FFFFFF",
  "flyout": "#F9F9F9",
  "scrollbar": "#CECDCE",
  "scrollbarHover": "#CECDCE",
  "textField": "#FFFFFF",
  "textFieldText": "#575E75",
  "insertionMarker": "#000000",
  "insertionMarkerOpacity": 0.2,
  "dragShadowOpacity": 0.3,
  "stackGlow": "#FFF200",
  "stackGlowSize": 4,
  "stackGlowOpacity": 1,
  "replacementGlow": "#FFFFFF",
  "replacementGlowSize": 2,
  "replacementGlowOpacity": 1,
  "colourPickerStroke": "#FFFFFF",
  // CSS colours: support RGBA
  "fieldShadow": "rgba(0,0,0,0.1)",
  "dropDownShadow": "rgba(0, 0, 0, .3)",
  "numPadBackground": "#547AB2",
  "numPadBorder": "#435F91",
  "numPadActiveBackground": "#435F91",
  "numPadText": "white", // Do not use hex here, it cannot be inlined with data-uri SVG
  "valueReportBackground": "#FFFFFF",
  "valueReportBorder": "#AAAAAA",
  "valueReportForeground": "#000000",
  "errorReportBackground": "#FFEEEE",
  "errorReportBorder": "#FF4444",
  "errorReportForeground": "#441111",
  "menuHover": "rgba(0, 0, 0, 0.2)",
  "contextMenuBackground": "#ffffff",
  "contextMenuBorder": "#cccccc",
  "contextMenuForeground": "#000000",
  "contextMenuActiveBackground": "#d6e9f8",
  "contextMenuDisabledForeground": "#cccccc",
  "flyoutLabelColor": "#575E75",
  "checkboxInactiveBackground": "#ffffff",
  "checkboxInactiveBorder": "#c8c8c8",
  "checkboxActiveBackground": "#4C97FF",
  "checkboxActiveBorder": "#3373CC",
  "checkboxCheck": "#ffffff",
  "buttonActiveBackground": "#ffffff",
  "buttonForeground": "#575E75",
  "buttonBorder": "#c6c6c6",
  "zoomIconFilter": "none",
  "checkboxFieldBackground": "#33D833"
};

/**
 * Override the colours in Blockly.Colours with new values basded on the
 * given dictionary.
 * @param {!Object} colours Dictionary of colour properties and new values.
 * @package
 */
Blockly.Colours.overrideColours = function(colours) {
  // Colour overrides provided by the injection
  if (colours) {
    for (var colourProperty in colours) {
      if (colours.hasOwnProperty(colourProperty) &&
          Blockly.Colours.hasOwnProperty(colourProperty)) {
        // If a property is in both colours option and Blockly.Colours,
        // set the Blockly.Colours value to the override.
        // Override Blockly category color object properties with those
        // provided.
        var colourPropertyValue = colours[colourProperty];
        if (goog.isObject(colourPropertyValue)) {
          for (var colourSequence in colourPropertyValue) {
            if (colourPropertyValue.hasOwnProperty(colourSequence) &&
              Blockly.Colours[colourProperty].hasOwnProperty(colourSequence)) {
              Blockly.Colours[colourProperty][colourSequence] =
                  colourPropertyValue[colourSequence];
            }
          }
        } else {
          Blockly.Colours[colourProperty] = colourPropertyValue;
        }
      }
    }
  }
};

/**
 * Creates an SVG tint filter.
 * Stolen from SharkPool, adapted for Blockly... then editted by SharkPool.
 * @param {String} hex The target color for the tint.
 * @returns {String} SVG filter string.
 */
Blockly.Colours.tintFilter = function (hex) {
  if (!hex) return 'none';

  var rgb = goog.color.hexToRgb(hex.substring(0, 7));

  return 'url("data:image/svg+xml,' +
    '<svg xmlns=\'http://www.w3.org/2000/svg\'>' +
      '<filter id=\'recolor\'>' +
        '<feColorMatrix color-interpolation-filters=\'sRGB\' values=\'' +
          '0 0 0 0 ' + (rgb[0] / 255) +
          ' 0 0 0 0 ' + (rgb[1] / 255) +
          ' 0 0 0 0 ' + (rgb[2] / 255) +
          ' 0 0 0 1 0' +
        '\'/>' +
      '</filter>' +
    '</svg>#recolor' +
  '")';
};