var _ = require('underscore');
var moment = require('moment');
var config = require('./config');


function HwWindowCovering() {
}

_.extend(HwWindowCovering.prototype, {
        constructor: function (o) {
            this.usedOutputPins = o.usedOutputPins;
        },
        start: function () {
            this.init();
        },
        init: function () {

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
);


// Helpers
// -------

// Helper function to correctly set up the prototype chain, for subclasses.
// Similar to `goog.inherits`, but uses a hash of prototype properties and
// class properties to be extended.
HwWindowCovering.extend = function (protoProps, staticProps) {
    var parent = this;
    var child;

    // The constructor function for the new subclass is either defined by you
    // (the "constructor" property in your `extend` definition), or defaulted
    // by us to simply call the parent's constructor.
    if (protoProps && _.has(protoProps, 'constructor')) {
        child = protoProps.constructor;
    } else {
        child = function () {
            return parent.apply(this, arguments);
        };
    }

    // Add static properties to the constructor function, if supplied.
    _.extend(child, parent, staticProps);

    // Set the prototype chain to inherit from `parent`, without calling
    // `parent`'s constructor function.
    var Surrogate = function () {
        this.constructor = child;
    };
    Surrogate.prototype = parent.prototype;
    child.prototype = new Surrogate();

    // Add prototype properties (instance properties) to the subclass,
    // if supplied.
    if (protoProps) {
        _.extend(child.prototype, protoProps);
    }

    // Set a convenience property in case the parent's prototype is needed
    // later.
    child.__super__ = parent.prototype;

    return child;
};

module.exports = HwWindowCovering;
