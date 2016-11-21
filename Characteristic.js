var _ = require('underscore');
var iid = require('./iid');

function Characteristic() {
}

_.extend(Characteristic.prototype, {
    constructor: function (props) {
        // function Characteristic(displayName, UUID, props) {
        // this.displayName = displayName;
        // this.UUID = UUID;
        this.iid = null; // assigned by our containing Service
        this.value = null;
        this.props = props || {
                format: null,
                unit: null,
                minValue: null,
                maxValue: null,
                minStep: null,
                perms: []
            };

    },
    setProps: function (props) {
        _.each(props, function (val, key) {
            this.props[key] = val;
        }, this)

    },
    getDefaultValue: function () {
        switch (this.props.format) {
            case Characteristic.prototype.Formats.BOOL:
                return false;
            case Characteristic.prototype.Formats.STRING:
                return "";
            case Characteristic.prototype.Formats.ARRAY:
                return []; // who knows!
            case Characteristic.prototype.Formats.DICTIONARY:
                return {}; // who knows!
            case Characteristic.prototype.Formats.DATA:
                return ""; // who knows!
            case Characteristic.prototype.Formats.TLV8:
                return ""; // who knows!
            default:
                return this.props.minValue || 0;
        }
    },

    getValue: function (callback) {
        // no one is listening to the 'get' event, so just return the cached value
        if (callback) {
            callback(null, this.value);
        } else {
            return this.value;
        }
    },

    setValue: function (newValue, callback) {
        if (newValue === undefined || newValue === null) {
            newValue = this.getDefaultValue();
        }
        // no one is listening to the 'set' event, so just assign the value blindly
        var oldValue = this.value;
        this.value = newValue;
        if (callback) callback();

        // if (oldValue !== newValue)
        //     this.emit('change', { oldValue:oldValue, newValue:newValue, context:context });

        return this; // for chaining
    },

    getUnitForDisplay: function () {
        var unit = '';
        if (this.props.unit) {
            unit = this.props.unit.displayName;
        }
        return unit;
    },

    _assignID: function (accessoryUuid, serviceUUID) {

        // generate our IID based on our UUID
        this.iid = iid.getIID(accessoryUuid, serviceUUID, this.constructor.UUID);
    }


}, {

    // Known HomeKit formats
    Formats: {
        ALARMS: 'alarms',   // HB specific: array of UUIDs of iids from referenced services (used for alarms)
        BOOL: 'bool',
        INT: 'int',
        FLOAT: 'float',
        STRING: 'string',
        ARRAY: 'array', // unconfirmed
        DICTIONARY: 'dictionary', // unconfirmed
        UINT8: 'uint8',
        UINT16: 'uint16',
        UINT32: 'uint32',
        UINT64: 'uint64',
        DATA: 'data', // unconfirmed
        TLV8: 'tlv8'
    },
    // Known HomeKit unit types
    Units: {
        // HomeKit only defines Celsius, for Fahrenheit, it requires iOS app to do the conversion.
        CELSIUS: {name: 'celsius', displayName: '°C'},
        PERCENTAGE: {name: 'percentage', displayName: '%'},
        ARC_DEGREE: {name: 'arcdegrees', displayName: '°'},
        LUX: {name: 'lux', displayName: 'lx'},
        SECONDS: {name: 'seconds', displayName: 's'},
        MILLISECONDS: {name: 'milliseconds', displayName: 'ms'},
        KMPERHOUR: {name: 'kmperhour', displayName: 'km/h'},
        METERPERSECOND: {name: 'meterpersecond', displayName: 'm/s'}
    },

    // Known HomeKit permission types
    Perms: {
        READ: 'pr',
        WRITE: 'pw',
        NOTIFY: 'ev',
        HIDDEN: 'hd'
    }


});


// Helpers
// -------

// Helper function to correctly set up the prototype chain, for subclasses.
// Similar to `goog.inherits`, but uses a hash of prototype properties and
// class properties to be extended.
Characteristic.extend = function (protoProps, staticProps) {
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

module.exports = Characteristic;
