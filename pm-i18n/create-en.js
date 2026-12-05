const fs = require('fs');
const path = require('path');

const Blockly = {Msg: {}};
const file = fs.readFileSync(path.resolve(__dirname, '../msg/messages.js'), 'utf-8');
for (const line of file.split('\n')) if (line.startsWith('Blockly.Msg.PM_')) eval(line);

Blockly.Msg = Object.fromEntries(Object.entries(Blockly.Msg).filter(v => v[0].startsWith("PM_")))

fs.writeFileSync(path.resolve(__dirname, './json/en.json'), JSON.stringify(Blockly.Msg, null, 4), 'utf8')