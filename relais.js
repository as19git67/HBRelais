var MCP23017 = require('node-mcp23017');

module.exports.init = function() {
var mcp = new MCP23017({
  address: 0x20, //default: 0x20
  device: '/dev/i2c-1', // '/dev/i2c-1' on model B | '/dev/i2c-0' on model A
  debug: true //default: false
});

mcp.pinMode(0, mcp.OUTPUT);
var s = false;
setInterval(function() {
if (s) {
mcp.digitalWrite(0, mcp.LOW);
s = false;
} else {
mcp.digitalWrite(0, mcp.HIGH);
s= true;
}
}, 1000);
}

