var _ = require('underscore');
var moment = require('moment');
var config = require('./config');
var Device = require('./device');



module.exports.init = function () {

    var device = new Device({
        features: config.get('services'),
        useIPv6: config.get('useIPv6'),
        MulticastIPv6Address: config.get('MulticastIPv6Address'),
        MulticastAddress: config.get('MulticastAddress'),
        MulticastSocket: config.get('MulticastSocket')
    });

    var MCP23017 = require('node-mcp23017');
    var mcp = new MCP23017({
        address: 0x20, //default: 0x20
        device: '/dev/i2c-1', // '/dev/i2c-1' on model B | '/dev/i2c-0' on model A
        debug: true //default: false
    });

    mcp.pinMode(0, mcp.OUTPUT);
    var s = false;
    setInterval(function () {
        if (s) {
            mcp.digitalWrite(0, mcp.LOW);
            s = false;
        } else {
            mcp.digitalWrite(0, mcp.HIGH);
            s = true;
        }
    }, 1000);
};

