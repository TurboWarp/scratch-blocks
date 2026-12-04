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

Blockly.Blocks.looks = Blockly.Blocks.looks || {};

Blockly.Blocks['looks_sayforsecs'] = {
  /**
   * Block to say for some time.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SAYFORSECS,
      "args0": [
        {
          "type": "input_value",
          "name": "MESSAGE"
        },
        {
          "type": "input_value",
          "name": "SECS"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_say'] = {
  /**
   * Block to say.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SAY,
      "args0": [
        {
          "type": "input_value",
          "name": "MESSAGE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_thinkforsecs'] = {
  /**
   * Block to think for some time.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_THINKFORSECS,
      "args0": [
        {
          "type": "input_value",
          "name": "MESSAGE"
        },
        {
          "type": "input_value",
          "name": "SECS"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_think'] = {
  /**
   * Block to think.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_THINK,
      "args0": [
        {
          "type": "input_value",
          "name": "MESSAGE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_show'] = {
  /**
   * Show block.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SHOW,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_hide'] = {
  /**
   * Hide block.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_HIDE,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_hideallsprites'] = {
  /**
   * Hide-all-sprites block. Does not actually do anything. This is an
   * obsolete block that is implemented for compatibility with Scratch 2.0
   * projects.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_HIDEALLSPRITES,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_changeeffectby'] = {
  /**
   * Block to change graphic effect.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_CHANGEEFFECTBY,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "EFFECT",
          "options": [
            [Blockly.Msg.LOOKS_EFFECT_COLOR, 'COLOR'],
            [Blockly.Msg.LOOKS_EFFECT_FISHEYE, 'FISHEYE'],
            [Blockly.Msg.LOOKS_EFFECT_WHIRL, 'WHIRL'],
            [Blockly.Msg.LOOKS_EFFECT_PIXELATE, 'PIXELATE'],
            [Blockly.Msg.LOOKS_EFFECT_MOSAIC, 'MOSAIC'],
            [Blockly.Msg.LOOKS_EFFECT_BRIGHTNESS, 'BRIGHTNESS'],
            [Blockly.Msg.LOOKS_EFFECT_GHOST, 'GHOST'],
            [Blockly.Msg.PM_LOOKS_EFFECT_SATURATION, 'SATURATION'],
            [Blockly.Msg.PM_LOOKS_EFFECT_RED, 'RED'],
            [Blockly.Msg.PM_LOOKS_EFFECT_GREEN, 'GREEN'],
            [Blockly.Msg.PM_LOOKS_EFFECT_BLUE, 'BLUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_OPAQUE, 'OPAQUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_HORIZ_SHEAR, 'HORIZONTAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_VERTI_SHEAR, 'VERTICAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_X, 'REPEAT_X'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_Y, 'REPEAT_Y']
          ]
        },
        {
          "type": "input_value",
          "name": "CHANGE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_seteffectto'] = {
  /**
   * Block to set graphic effect.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SETEFFECTTO,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "EFFECT",
          "options": [
            [Blockly.Msg.LOOKS_EFFECT_COLOR, 'COLOR'],
            [Blockly.Msg.LOOKS_EFFECT_FISHEYE, 'FISHEYE'],
            [Blockly.Msg.LOOKS_EFFECT_WHIRL, 'WHIRL'],
            [Blockly.Msg.LOOKS_EFFECT_PIXELATE, 'PIXELATE'],
            [Blockly.Msg.LOOKS_EFFECT_MOSAIC, 'MOSAIC'],
            [Blockly.Msg.LOOKS_EFFECT_BRIGHTNESS, 'BRIGHTNESS'],
            [Blockly.Msg.LOOKS_EFFECT_GHOST, 'GHOST'],
            [Blockly.Msg.PM_LOOKS_EFFECT_SATURATION, 'SATURATION'],
            [Blockly.Msg.PM_LOOKS_EFFECT_RED, 'RED'],
            [Blockly.Msg.PM_LOOKS_EFFECT_GREEN, 'GREEN'],
            [Blockly.Msg.PM_LOOKS_EFFECT_BLUE, 'BLUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_OPAQUE, 'OPAQUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_HORIZ_SHEAR, 'HORIZONTAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_VERTI_SHEAR, 'VERTICAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_X, 'REPEAT_X'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_Y, 'REPEAT_Y']
          ]
        },
        {
          "type": "input_value",
          "name": "VALUE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_cleargraphiceffects'] = {
  /**
   * Block to clear graphic effects.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_CLEARGRAPHICEFFECTS,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_changesizeby'] = {
  /**
   * Block to change size
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_CHANGESIZEBY,
      "args0": [
        {
          "type": "input_value",
          "name": "CHANGE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_setsizeto'] = {
  /**
   * Block to set size
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SETSIZETO,
      "args0": [
        {
          "type": "input_value",
          "name": "SIZE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_size'] = {
  /**
   * Block to report size
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SIZE,
      "category": Blockly.Categories.looks,
      "checkboxInFlyout": true,
      "extensions": ["colours_looks", "output_number"]
    });
  }
};

Blockly.Blocks['looks_changestretchby'] = {
  /**
   * Block to change stretch. Does not actually do anything. This is an
   * obsolete block that is implemented for compatibility with Scratch 1.4
   * projects as well as 2.0 projects that still have the block.
   * The "stretch" blocks were introduced in very early versions of Scratch,
   * but their functionality was removed shortly later. They still appeared
   * correctly up until (and including) Scratch 1.4 - as "change stretch by"
   * and "set stretch to" - but were removed altogether in Scratch 2.0, and
   * displayed as red "undefined" blocks. Some Scratch projects still contain
   * these blocks, however, and they don't open in 3.0 unless the blocks
   * actually exist (though they still don't funcitonally do anything).
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_CHANGESTRETCHBY,
      "args0": [
        {
          "type": "input_value",
          "name": "CHANGE"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_setstretchto'] = {
  /**
   * Block to set stretch. Does not actually do anything. This is an obsolete
   * block that is implemented for compatibility with Scratch 1.4 projects
   * (see looks_changestretchby).
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SETSTRETCHTO,
      "args0": [
        {
          "type": "input_value",
          "name": "STRETCH"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_costume'] = {
  /**
   * Costumes drop-down menu.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "COSTUME",
          "options": [
            ['costume1', 'COSTUME1'],
            ['costume2', 'COSTUME2']
          ]
        }
      ],
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks['looks_switchcostumeto'] = {
  /**
   * Block to switch the sprite's costume to the selected one.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SWITCHCOSTUMETO,
      "args0": [
        {
          "type": "input_value",
          "name": "COSTUME"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_nextcostume'] = {
  /**
   * Block to switch the sprite's costume to the next one.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_NEXTCOSTUME,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_switchbackdropto'] = {
  /**
   * Block to switch the backdrop to the selected one.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SWITCHBACKDROPTO,
      "args0": [
        {
          "type": "input_value",
          "name": "BACKDROP"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_backdrops'] = {
  /**
   * Backdrop list
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "id": "looks_backdrops",
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "BACKDROP",
          "options": [
            ['backdrop1', 'BACKDROP1']
          ]
        }
      ],
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks['looks_gotofrontback'] = {
  /**
   * "Go to front/back" Block.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_GOTOFRONTBACK,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "FRONT_BACK",
          "options": [
            [Blockly.Msg.LOOKS_GOTOFRONTBACK_FRONT, 'front'],
            [Blockly.Msg.LOOKS_GOTOFRONTBACK_BACK, 'back']
          ]
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_goforwardbackwardlayers'] = {
  /**
   * "Go forward/backward [Number] Layers" Block.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_GOFORWARDBACKWARDLAYERS,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "FORWARD_BACKWARD",
          "options": [
            [Blockly.Msg.LOOKS_GOFORWARDBACKWARDLAYERS_FORWARD, 'forward'],
            [Blockly.Msg.LOOKS_GOFORWARDBACKWARDLAYERS_BACKWARD, 'backward']
          ]
        },
        {
          "type": "input_value",
          "name": "NUM"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_backdropnumbername'] = {
  /**
   * Block to report backdrop's number or name
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_BACKDROPNUMBERNAME,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "NUMBER_NAME",
          "options": [
            [Blockly.Msg.LOOKS_NUMBERNAME_NUMBER, 'number'],
            [Blockly.Msg.LOOKS_NUMBERNAME_NAME, 'name']
          ]
        }
      ],
      "category": Blockly.Categories.looks,
      "checkboxInFlyout": true,
      "extensions": ["colours_looks", "output_number"]
    });
  }
};

Blockly.Blocks['looks_costumenumbername'] = {
  /**
   * Block to report costume's number or name
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_COSTUMENUMBERNAME,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "NUMBER_NAME",
          "options": [
            [Blockly.Msg.LOOKS_NUMBERNAME_NUMBER, 'number'],
            [Blockly.Msg.LOOKS_NUMBERNAME_NAME, 'name']
          ]
        }
      ],
      "category": Blockly.Categories.looks,
      "checkboxInFlyout": true,
      "extensions": ["colours_looks", "output_number"]
    });
  }
};

Blockly.Blocks['looks_switchbackdroptoandwait'] = {
  /**
   * Block to switch the backdrop to the selected one and wait.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_SWITCHBACKDROPTOANDWAIT,
      "args0": [
        {
          "type": "input_value",
          "name": "BACKDROP"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_nextbackdrop'] = {
  /**
   * Block to switch the backdrop to the next one.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.LOOKS_NEXTBACKDROP_BLOCK,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_stoptalking'] = {
  /**
   * pm: Block to stop talking/thinking.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_STOPTALKING,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_setStretch"] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_SETSTRETCH,
      "args0": [
        {
          "type": "input_value",
          "name": "X"
        },
        {
          "type": "input_value",
          "name": "Y"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["shape_statement", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_changeStretch"] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_CHANGESTRETCH,
      "args0": [
        {
          "type": "input_value",
          "name": "X"
        },
        {
          "type": "input_value",
          "name": "Y"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["shape_statement", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_stretchGetX"] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_STRETCHX,
      "checkboxInFlyout": true,
      "category": Blockly.Categories.looks,
      "extensions": ["output_number", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_stretchGetY"] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_STRETCHY,
      "checkboxInFlyout": true,
      "category": Blockly.Categories.looks,
      "extensions": ["output_number", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_setTintColor"] = {
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "args0": [
        {
          "type": "input_value",
          "name": "color"
        }
      ],
      "message0": Blockly.Msg.PM_LOOKS_SETTINTCOLOR,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_tintColor'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_TINTCOLOR,
      "category": Blockly.Categories.looks,
      "checkboxInFlyout": true,
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks['looks_previouscostume'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_PREVIOUSCOSTUME,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_previousbackdrop'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_PREVIOUSBACKDROP,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_getOtherSpriteVisible_menu'] = {
  init: function () {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "VISIBLE_OPTION",
          "options": [
            ["myself", '_myself_']
          ]
        }
      ],
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks["looks_getOtherSpriteVisible"] = {
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "category": "looks",
      "message0": Blockly.Msg.PM_LOOKS_GETOTHERSPRITEVISIBLE,
      "args0": [
        {
          "type": "input_value",
          "name": "VISIBLE_OPTION"
        }
      ],
      "extensions": [
        "output_boolean",
        "colours_looks"
      ]
    });
  }
};

Blockly.Blocks['looks_getinputofcostume'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_GETINPUTOFCOSTUME,
      "args0": [
        {
          "type": "input_value",
          "name": "INPUT"
        },
        {
          "type": "input_value",
          "name": "COSTUME"
        }
      ],
      "category": Blockly.Categories.looks,
      "inputsInline": true,
      "extensions": ["colours_looks", "output_number", "output_string"]
    });
  }
};

// duplicate to fix width and height bug
Blockly.Blocks['looks_getinputofcostumenew'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_GETINPUTOFCOSTUME,
      "args0": [
        {
          "type": "input_value",
          "name": "INPUT"
        },
        {
          "type": "input_value",
          "name": "COSTUME"
        }
      ],
      "category": Blockly.Categories.looks,
      "inputsInline": true,
      "extensions": ["colours_looks", "output_number", "output_string"]
    });
  }
};

Blockly.Blocks['looks_getinput_menu'] = {
  init: function () {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "INPUT",
          "options": [
            ['width', 'width'],
            ['height', 'height'],
            ['rotation center x', 'rotation center x'],
            ['rotation center y', 'rotation center y'],
            ['drawing mode', 'drawing mode']
          ]
        }
      ],
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks['looks_goTargetLayer'] = {
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_GOTARGETLAYER,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "FORWARD_BACKWARD",
          "options": [
            ['infront', 'infront'],
            ['behind', 'behind']
          ]
        },
        {
          "type": "input_value",
          "name": "VISIBLE_OPTION"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_layersSetLayer"] = {
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "category": "looks",
      "message0": Blockly.Msg.PM_LOOKS_LAYERSSETLAYER,
      "args0": [
        {
          "type": "input_value",
          "name": "NUM"
        }
      ],
      "extensions": [
        "shape_statement",
        "colours_looks"
      ]
    });
  }
};

Blockly.Blocks["looks_layersGetLayer"] = {
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "category": "looks",
      "message0": Blockly.Msg.PM_LOOKS_LAYERSGETLAYER,
      "checkboxInFlyout": true,
      "extensions": [
        "output_number",
        "colours_looks"
      ]
    });
  }
};

Blockly.Blocks["looks_setFont"] = {
  /**
   * pm: Set font of speech bubble.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "args0": [
        {
          "type": "input_value",
          "name": "font"
        },
        {
          "type": "input_value",
          "name": "size"
        }
      ],
      "message0": Blockly.Msg.PM_LOOKS_SETFONT,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_setColor"] = {
  /**
   * pm: Set color of speech bubble.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "prop",
          "options": [
            [Blockly.Msg.PM_LOOKS_SETCOLOR_BORDER, "BUBBLE_STROKE"],
            [Blockly.Msg.PM_LOOKS_SETCOLOR_FILL, "BUBBLE_FILL"],
            [Blockly.Msg.PM_LOOKS_SETCOLOR_TEXT, "TEXT_FILL"]
          ]
        },
        {
          "type": "input_value",
          "name": "color"
        }
      ],
      "message0": Blockly.Msg.PM_LOOKS_SETCOLOR,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_setShape"] = {
  /**
   * pm: Set shape of speech bubble.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "inputsInline": true,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "prop",
          "options": [
            [Blockly.Msg.PM_LOOKS_SETSHAPE_MINWIDTH, "MIN_WIDTH"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_MAXWIDTH, "MAX_LINE_WIDTH"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_BORDERWIDTH, "STROKE_WIDTH"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_PADDING, "PADDING"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_CORNERRADIUS, "CORNER_RADIUS"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_TAILHEIGHT, "TAIL_HEIGHT"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_FONTHEIGHTRATIO, "FONT_HEIGHT_RATIO"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_LINEHEIGHT, "LINE_HEIGHT"],
            [Blockly.Msg.PM_LOOKS_SETSHAPE_TEXTLIM, "texlim"]
          ]
        },
        {
          "type": "input_value",
          "name": "color"
        }
      ],
      "message0": Blockly.Msg.PM_LOOKS_SETSHAPE,
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_changeVisibilityOfSprite_menu'] = {
  /**
   * pm: Hide or show a sprite.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": "%1",
      "args0": [
        {
          "type": "field_dropdown",
          "name": "VISIBLE_OPTION",
          "options": [
            ["myself", '_myself_']
          ]
        }
      ],
      "extensions": ["colours_looks", "output_string"]
    });
  }
};

Blockly.Blocks['looks_changeVisibilityOfSprite'] = {
  /**
   * pm: Hide or show a sprite.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": "%1 %2",
      "inputsInline": true,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "VISIBLE_TYPE",
          "options": [
            ["show", "show"],
            ["hide", "hide"]
          ]
        },
        {
          "type": "input_value",
          "name": "VISIBLE_OPTION"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_changeVisibilityOfSpriteShow'] = {
  /**
   * pm: Show a sprite.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_CHANGEVISIBILITYOFSPRITESHOW,
      "inputsInline": true,
      "args0": [
        {
          "type": "input_value",
          "name": "VISIBLE_OPTION"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks['looks_changeVisibilityOfSpriteHide'] = {
  /**
   * pm: Hide a sprite.
   * @this Blockly.Block
   */
  init: function () {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_CHANGEVISIBILITYOFSPRITEHIDE,
      "inputsInline": true,
      "args0": [
        {
          "type": "input_value",
          "name": "VISIBLE_OPTION"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_getEffectValue"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_GET_EFFECT,
      "checkboxInFlyout": true,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "EFFECT",
          "options": [
            [Blockly.Msg.LOOKS_EFFECT_COLOR, 'COLOR'],
            [Blockly.Msg.LOOKS_EFFECT_FISHEYE, 'FISHEYE'],
            [Blockly.Msg.LOOKS_EFFECT_WHIRL, 'WHIRL'],
            [Blockly.Msg.LOOKS_EFFECT_PIXELATE, 'PIXELATE'],
            [Blockly.Msg.LOOKS_EFFECT_MOSAIC, 'MOSAIC'],
            [Blockly.Msg.LOOKS_EFFECT_BRIGHTNESS, 'BRIGHTNESS'],
            [Blockly.Msg.LOOKS_EFFECT_GHOST, 'GHOST'],
            [Blockly.Msg.PM_LOOKS_EFFECT_SATURATION, 'SATURATION'],
            [Blockly.Msg.PM_LOOKS_EFFECT_RED, 'RED'],
            [Blockly.Msg.PM_LOOKS_EFFECT_GREEN, 'GREEN'],
            [Blockly.Msg.PM_LOOKS_EFFECT_BLUE, 'BLUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_OPAQUE, 'OPAQUE'],
            [Blockly.Msg.PM_LOOKS_EFFECT_HORIZ_SHEAR, 'HORIZONTAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_VERTI_SHEAR, 'VERTICAL_SHEAR'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_X, 'REPEAT_X'],
            [Blockly.Msg.PM_LOOKS_EFFECT_REPEAT_Y, 'REPEAT_Y']
          ]
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["output_number", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_set_blend_mode"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_BLENDMODE,
      "args0": [
        {
          "type": "field_dropdown",
          "name": "BLENDMODE",
          "options": [
            [Blockly.Msg.PM_LOOKS_BLENDMODE_NORMAL, 'NORMAL'],
            [Blockly.Msg.PM_LOOKS_BLENDMODE_ADDITIVE, 'ADDITIVE'],
            [Blockly.Msg.PM_LOOKS_BLENDMODE_MULTIPLICATIVE, 'MULTIPLICATIVE'],
            [Blockly.Msg.PM_LOOKS_BLENDMODE_SUBTRACTIVE, 'SUBTRACTIVE'],
            [Blockly.Msg.PM_LOOKS_BLENDMODE_SCREEN, 'SCREEN'],
            [Blockly.Msg.PM_LOOKS_BLENDMODE_DIFFERENCE, 'DIFFERENCE'],
          ]
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    });
  }
};

Blockly.Blocks["looks_getSpriteVisible"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_VISIBLE,
      "checkboxInFlyout": true,
      "category": Blockly.Categories.looks,
      "extensions": ["output_boolean", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_sayHeight"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_BUBBLEHEIGHT,
      "checkboxInFlyout": true,
      "category": Blockly.Categories.looks,
      "extensions": ["output_number", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_sayWidth"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_BUBBLEWIDTH,
      "checkboxInFlyout": true,
      "category": Blockly.Categories.looks,
      "extensions": ["output_number", "colours_looks"]
    });
  }
};

Blockly.Blocks["looks_setSpriteVisible"] = {
  init: function() {
    this.jsonInit({
      "message0": Blockly.Msg.PM_LOOKS_SETVISIBLE,
      "args0": [
        {
          "type": "input_value",
          "name": "VISIBILITY",
          "check": "Boolean"
        }
      ],
      "category": Blockly.Categories.looks,
      "extensions": ["colours_looks", "shape_statement"]
    })
  }
}