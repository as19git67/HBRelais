var _ = require('underscore');
var moment = require('moment');
var config = require('./config');
var Device = require('./device');

module.exports = HwWindowCovering = Device.extend({
        init: function () {
            var name = this.service.getCharacteristic(CharacteristicName).getValue();
            console.log(name + " is using output pins ", this.usedOutputPins);

            try {
                var MCP23017 = require('node-mcp23017');
                var mcp = new MCP23017({
                    address: 0x20, //default: 0x20
                    device: '/dev/i2c-1', // '/dev/i2c-1' on model B | '/dev/i2c-0' on model A
                    debug: true //default: false
                });

                _.each(this.usedOutputPins, function (outputPinNr) {
                    console.log("setting pin " + outputPinNr + " to output");
                    mcp.pinMode(outputPinNr, mcp.OUTPUT);
                });
            }
            catch (ex) {
                console.log("node-mcp23017 not available");
            }
        },
        run: function () {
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

        }
    }
)
;
