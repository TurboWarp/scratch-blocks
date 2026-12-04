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

import Blockly from '../core/blockly_namespace.js';
import '../core/blocks.js';
import '../core/colours.js';
import '../core/constants.js';
import './vertical_extensions.js';

Blockly.Blocks.sensing = Blockly.Blocks.sensing || {};

Blockly.Blocks['sensing_touchingobject'] = {
  /**
   * Block to Report if its touching a Object.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_TOUCHINGOBJECT,
      "args0": [
        {
          "type": "input_value",
          "name": "TOUCHINGOBJECTMENU"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_touchingobjectmenu'] = {
  /**
   * "Touching [Object]" Block Menu.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "TOUCHINGOBJECTMENU",
          "options": [
            [Blockly.Msg.SENSING_TOUCHINGOBJECT_POINTER, '_mouse_'],
            [Blockly.Msg.SENSING_TOUCHINGOBJECT_EDGE, '_edge_']
          ]
        }
      ],
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};

Blockly.Blocks['sensing_touchingcolor'] = {
  /**
   * Block to Report if its touching a certain Color.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_TOUCHINGCOLOR,
      "args0": [
        {
          "type": "input_value",
          "name": "COLOR"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_coloristouchingcolor'] = {
  /**
   * Block to Report if a color is touching a certain Color.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_COLORISTOUCHINGCOLOR,
      "args0": [
        {
          "type": "input_value",
          "name": "COLOR"
        },
        {
          "type": "input_value",
          "name": "COLOR2"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_distanceto'] = {
  /**
   * Block to Report distance to another Object.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_DISTANCETO,
      "args0": [
        {
          "type": "input_value",
          "name": "DISTANCETOMENU"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_distancetomenu'] = {
  /**
   * "Distance to [Object]" Block Menu.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "DISTANCETOMENU",
          "options": [
            [Blockly.Msg.SENSING_DISTANCETO_POINTER, '_mouse_']
          ]
        }
      ],
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};

Blockly.Blocks['sensing_askandwait'] = {
  /**
   * Block to ask a question and wait
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_ASKANDWAIT,
      "args0": [
        {
          "type": "input_value",
          "name": "QUESTION"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "shape_statement"]
    });
  }
};

Blockly.Blocks['sensing_answer'] = {
  /**
   * Block to report answer
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_ANSWER,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_keypressed'] = {
  /**
   * Block to Report if a key is pressed.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_KEYPRESSED,
      "args0": [
        {
          "type": "input_value",
          "name": "KEY_OPTION"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_keyoptions'] = {
  /**
   * Options for Keys
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "KEY_OPTION",
          "options": [
            [Blockly.Msg.EVENT_WHENKEYPRESSED_SPACE, 'space'],
            [Blockly.Msg.EVENT_WHENKEYPRESSED_UP, 'up arrow'],
            [Blockly.Msg.EVENT_WHENKEYPRESSED_DOWN, 'down arrow'],
            [Blockly.Msg.EVENT_WHENKEYPRESSED_RIGHT, 'right arrow'],
            [Blockly.Msg.EVENT_WHENKEYPRESSED_LEFT, 'left arrow'],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_ESCAPE, "escape"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_SHIFT, "shift"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_CONTROL, "control"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_BACKSPACE, "backspace"],
            [Blockly.Msg.EVENT_WHENKEYPRESSED_ANY, 'any'],
            ['a', 'a'],
            ['b', 'b'],
            ['c', 'c'],
            ['d', 'd'],
            ['e', 'e'],
            ['f', 'f'],
            ['g', 'g'],
            ['h', 'h'],
            ['i', 'i'],
            ['j', 'j'],
            ['k', 'k'],
            ['l', 'l'],
            ['m', 'm'],
            ['n', 'n'],
            ['o', 'o'],
            ['p', 'p'],
            ['q', 'q'],
            ['r', 'r'],
            ['s', 's'],
            ['t', 't'],
            ['u', 'u'],
            ['v', 'v'],
            ['w', 'w'],
            ['x', 'x'],
            ['y', 'y'],
            ['z', 'z'],
            ['0', '0'],
            ['1', '1'],
            ['2', '2'],
            ['3', '3'],
            ['4', '4'],
            ['5', '5'],
            ['6', '6'],
            ['7', '7'],
            ['8', '8'],
            ['9', '9'],
            ["!", "!"],
            ["@", "@"],
            ["#", "#"],
            ["$", "$"],
            ["%", "%"],
            ["^", "^"],
            ["&", "&"],
            ["*", "*"],
            ["(", "("],
            [")", ")"],
            ["_", "_"],
            ["+", "+"],
            ["{", "{"],
            ["}", "}"],
            ["|", "|"],
            [":", ":"],
            ['"', '"'],
            ["?", "?"],
            ["<", "<"],
            [">", ">"],
            ["~", "~"],
            ["-", "-"],
            [",", ","],
            [".", "."],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_DELETE, "delete"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_CAPSLOCK, "caps lock"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_SCROLLLOCK, "scroll lock"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_INSERT, "insert"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_HOME, "home"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_END, "end"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_PAGEUP, "page up"],
            [Blockly.Msg.PM_EVENT_WHENKEYPRESSED_PAGEDOWN, "page down"]
          ]
        }
      ],
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};

Blockly.Blocks['sensing_mousedown'] = {
  /**
   * Block to Report if the mouse is down.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_MOUSEDOWN,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_mousex'] = {
  /**
   * Block to report mouse's x position
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_MOUSEX,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_mousey'] = {
  /**
   * Block to report mouse's y position
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_MOUSEY,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_setdragmode'] = {
  /**
   * Block to set drag mode.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_SETDRAGMODE,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "DRAG_MODE",
          "options": [
            [Blockly.Msg.SENSING_SETDRAGMODE_DRAGGABLE, 'draggable'],
            [Blockly.Msg.SENSING_SETDRAGMODE_NOTDRAGGABLE, 'not draggable']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "shape_statement"]
    });
  }
};

Blockly.Blocks['sensing_loudness'] = {
  /**
   * Block to report loudness
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_LOUDNESS,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_loud'] = {
  /**
   * Block to report if the loudness is "loud" (greater than 10). This is an
   * obsolete block that is implemented for compatibility with Scratch 2.0 and
   * 1.4 projects.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_LOUD,
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_timer'] = {
  /**
   * Block to report timer
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_TIMER,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_resettimer'] = {
  /**
   * Block to reset timer
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_RESETTIMER,
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "shape_statement"]
    });
  }
};

Blockly.Blocks['sensing_of_object_menu'] = {
  /**
   * "* of _" object menu.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "OBJECT",
          "options": [
            ['Sprite1', 'Sprite1'],
            ['Stage', '_stage_']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};


Blockly.Blocks['sensing_of'] = {
  /**
   * Block to report properties of sprites.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_OF,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "PROPERTY",
          "options": [
            [Blockly.Msg.SENSING_OF_XPOSITION, 'x position'],
            [Blockly.Msg.SENSING_OF_YPOSITION, 'y position'],
            [Blockly.Msg.SENSING_OF_DIRECTION, 'direction'],
            [Blockly.Msg.SENSING_OF_COSTUMENUMBER, 'costume #'],
            [Blockly.Msg.SENSING_OF_COSTUMENAME, 'costume name'],
            [Blockly.Msg.SENSING_OF_SIZE, 'size'],
            [Blockly.Msg.SENSING_OF_VOLUME, 'volume'],
            [Blockly.Msg.SENSING_OF_BACKDROPNUMBER, 'backdrop #'],
            [Blockly.Msg.SENSING_OF_BACKDROPNAME, 'backdrop name']
          ]
        },
        {
          "type": "input_value",
          "name": "OBJECT"
        }
      ],
      "output": true,
      "category": Blockly.Categories.sensing,
      "outputShape": Blockly.OUTPUT_SHAPE_ROUND,
      "extensions": ["colours_sensing"]
    });
  }
};

Blockly.Blocks['sensing_current'] = {
  /**
   * Block to Report the current option.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_CURRENT,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "CURRENTMENU",
          "options": [
            [Blockly.Msg.SENSING_CURRENT_YEAR, 'YEAR'],
            [Blockly.Msg.SENSING_CURRENT_MONTH, 'MONTH'],
            [Blockly.Msg.SENSING_CURRENT_DATE, 'DATE'],
            [Blockly.Msg.SENSING_CURRENT_DAYOFWEEK, 'DAYOFWEEK'],
            [Blockly.Msg.SENSING_CURRENT_HOUR, 'HOUR'],
            [Blockly.Msg.SENSING_CURRENT_MINUTE, 'MINUTE'],
            [Blockly.Msg.SENSING_CURRENT_SECOND, 'SECOND'],
            [Blockly.Msg.PM_SENSING_CURRENT_TIMESTAMP, 'TIMESTAMP']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_dayssince2000'] = {
  /**
   * Block to report days since 2000
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_DAYSSINCE2000,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_username'] = {
  /**
   * Block to report user's username
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_USERNAME,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_userid'] = {
  /**
   * Block to report user's ID. Does not actually do anything. This is an
   * obsolete block that is implemented for compatibility with Scratch 2.0
   * projects.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.SENSING_USERID,
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_online'] = {
  init: function() {
    this.jsonInit({
      // TODO: we need infrastructure to translate new blockly strings
      "message0": "online?",
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_thing_has_number"] = {
  init: function() {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_HAS_NUMBER,
      "args0": [
        {
          "type": "input_value",
          "name": "TEXT1"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_thing_has_text"] = {
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_HAS_TEXT,
      "args0": [
        {
          "type": "input_value",
          "name": "TEXT1"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_thing_is_number"] = {
  init: function() {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_IS_NUMBER,
      "args0": [
        {
          "type": "input_value",
          "name": "TEXT1"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_thing_is_text"] = {
  init: function() {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_IS_TEXT,
      "args0": [
        {
          "type": "input_value",
          "name": "TEXT1"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_fulltouchingobjectmenu'] = {
  init: function () {
    this.jsonInit({
      message0: '%1',
      args0: [{
        type: 'field_dropdown',
        name: 'OBJECT',
        options: [
          ['mouse-pointer', '_mouse_'],
          ['edge', '_edge_']
        ]
      }],
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_touchingobjectmenusprites'] = {
  init: function () {
    this.jsonInit({
      message0: '%1',
      args0: [{
        type: 'field_dropdown',
        name: 'SPRITE',
        options: [['myself', '_myself_']]
      }],
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_scrolldirections'] = {
  init: function () {
    this.jsonInit({
      message0: '%1',
      args0: [{
        type: 'field_dropdown',
        name: 'SCROLL_OPTION',
        options: [['up', 'up'], ['down', 'down']]
      }],
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_fingeroptions'] = {
  init: function () {
    this.jsonInit({
      message0: '%1',
      args0: [{
        type: 'field_dropdown',
        name: 'FINGER',
        options: [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']]
      }],
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_objecttouchingclonesprite'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_OBJECT_TOUCHING_CLONE,
      args0: [
        { type: 'input_value', name: 'FULLTOUCHINGOBJECTMENU' },
        { type: 'input_value', name: 'SPRITETOUCHINGOBJECTMENU' }
      ],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_objecttouchingobject'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_OBJECT_TOUCHING_OBJECT,
      args0: [
        { type: 'input_value', name: 'FULLTOUCHINGOBJECTMENU' },
        { type: 'input_value', name: 'SPRITETOUCHINGOBJECTMENU' }
      ],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_keyhit'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_KEY_HIT,
      args0: [{ type: 'input_value', name: 'KEY_OPTION' }],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_mousescrolling'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_MOUSE_SCROLLING,
      args0: [{ type: 'input_value', name: 'SCROLL_OPTION' }],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_mouseclicked'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_MOUSE_CLICKED,
      checkboxInFlyout: true,
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_fingerdown'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_FINGER_DOWN,
      args0: [{ type: 'input_value', name: 'FINGER_OPTION' }],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_fingertapped'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_FINGER_TAPPED,
      args0: [{ type: 'input_value', name: 'FINGER_OPTION' }],
      extensions: ['output_boolean', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_fingerx'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_FINGER_X,
      args0: [{ type: 'input_value', name: 'FINGER_OPTION' }],
      extensions: ['output_number', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_fingery'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_FINGER_Y,
      args0: [{ type: 'input_value', name: 'FINGER_OPTION' }],
      extensions: ['output_number', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_getoperatingsystem'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_OPERATING_SYSTEM,
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_getbrowser'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_BROWSER,
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_geturl'] = {
  init: function () {
    this.jsonInit({
      message0: Blockly.Msg.PM_SENSING_URL,
      extensions: ['output_string', 'colours_sensing']
    });
  }
};

Blockly.Blocks['sensing_setclipboard'] = {
  /**
   * pm: Block to add an item to the Clipboard
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_CLIPBOARD_SET,
      "args0": [
        {
          "type": "input_value",
          "name": "ITEM"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "shape_statement"]
    });
  }
};

Blockly.Blocks['sensing_getclipboard'] = {
  /**
   * pm: Block to report the current item in the Clipboard
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_CLIPBOARD_GET,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};

Blockly.Blocks['sensing_mouse_button_down'] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_MOUSE_BUTTON_DOWN,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "BUTTON_OPTION",
          "options": [
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_LEFT, 'left'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_MIDDLE, 'middle'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_RIGHT, 'right'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_ANY, 'any']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_mouse_button_clicked'] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_MOUSE_BUTTON_CLICKED,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "BUTTON_OPTION",
          "options": [
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_LEFT, 'left'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_MIDDLE, 'middle'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_RIGHT, 'right'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_ANY, 'any']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_mouse_button_released'] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_MOUSE_BUTTON_RELEASED,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "BUTTON_OPTION",
          "options": [
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_LEFT, 'left'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_MIDDLE, 'middle'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_RIGHT, 'right'],
            [Blockly.Msg.PM_SENSING_MOUSE_BUTTON_ANY, 'any']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_mobile"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_MOBILE,
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_getspritewithattrib"] = {
  init: function() {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_GET_SPRITE_WITH_ATTRIB,
      "args0": [
        {
          "type": "input_value",
          "name": "var"
        },
        {
          "type": "input_value",
          "name": "val"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};

Blockly.Blocks['sensing_getdragmode'] = {
  /**
   * pm: Block to report drag mode.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_DRAGGABLE,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};Blockly.Blocks['sensing_set_of'] = {
  /**
   * Block to set properties of sprites.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_SET_OF,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "PROPERTY",
          "options": [
            [Blockly.Msg.SENSING_OF_XPOSITION, 'x position'],
            [Blockly.Msg.SENSING_OF_YPOSITION, 'y position'],
            [Blockly.Msg.SENSING_OF_DIRECTION, 'direction'],
            [Blockly.Msg.PM_SENSING_SET_OF_COSTUME, 'costume'],
            [Blockly.Msg.SENSING_OF_SIZE, 'size'],
            [Blockly.Msg.SENSING_OF_VOLUME, 'volume'],
            [Blockly.Msg.PM_SENSING_SET_OF_BACKDROP, 'backdrop']
          ]
        },
        {
          "type": "input_value",
          "name": "OBJECT"
        },
        {
          "type": "input_value",
          "name": "VALUE"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "shape_statement"]
    });
  }
};

Blockly.Blocks['sensing_loggedin'] = {
  /**
   * pm: Block to report if a user is logged in.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_LOGGED_IN,
      "category": Blockly.Categories.sensing,
      "checkboxInFlyout": true,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks["sensing_regextest"] = {
  init: function() {
    this.jsonInit({
      "inputsInline": true,
      "message0": Blockly.Msg.PM_SENSING_REGEX_TEST,
      "args0": [
        {
          "type": "input_value",
          "name": "text"
        },
        {
          "type": "input_value",
          "name": "reg"
        },
        {
          "type": "input_value",
          "name": "regrule"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_isUpperCase'] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_IS_UPPERCASE,
      "args0": [
        {
          "type": "input_value",
          "name": "text"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_boolean"]
    });
  }
};

Blockly.Blocks['sensing_getxyoftouchingsprite'] = {
  /**
   * Block to set drag mode.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_SENSING_XY_OF_TOUCHING,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "XY",
          "options": [
            ['x', 'x'],
            ['y', 'y']
          ]
        },
        {
          "type": "input_value",
          "name": "SPRITE"
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_number"]
    });
  }
};

Blockly.Blocks['sensing_sprites'] = {
  /**
   * Block to set drag mode.
   * @this Blockly.Block
   */
  init: function() {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "SPRITE",
          "options": [
            ['Sprite1', 'Sprite1'],
            ['Sprite2', 'Sprite2']
          ]
        }
      ],
      "category": Blockly.Categories.sensing,
      "extensions": ["colours_sensing", "output_string"]
    });
  }
};