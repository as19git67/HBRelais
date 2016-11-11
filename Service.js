var _ = require('underscore');
var iid = require('./iid');
var CharacteristicName = require('./Characteristic.Name');

function Service() {
}


_.extend(Service.prototype, {
    constructor: function (o) {
        this.characteristics = [];
        this.optionalCharacteristics = [];
        var options = o || {};
        this.minInstances = options.minInstances;
        this.maxInstances = options.maxInstances;
        this.inputsNeeded = options.inputsNeeded;
        this.outputsNeeded = options.outputsNeeded;
        this.addresses = options.addresses;

        // every service has an optional Characteristic.Name property - we'll set it to our displayName
        // if one was given
        if (Service.prototype.displayName) {
            // create the characteristic if necessary
            var nameCharacteristic =
                this.getCharacteristic(CharacteristicName) ||
                this.addCharacteristic(CharacteristicName);

            nameCharacteristic.setValue(displayName);
        }

    },

    _assignIDs: function (accessoryUuid) {

        // the Accessory Information service must have a (reserved by IdentifierCache) ID of 1
        if (this.constructor.UUID === '0000003E-0000-1000-8000-0026BB765291') {
            this.iid = 1;
        }
        else {
            // assign our own ID based on our UUID
            this.iid = iid.getIID(accessoryUuid, this.constructor.UUID);
        }

        // assign IIDs to our Characteristics
        for (var index in this.characteristics) {
            var characteristic = this.characteristics[index];
            characteristic._assignID(accessoryUuid, this.constructor.UUID);
        }
    },

    addCharacteristic: function (characteristic) {
        // characteristic might be a constructor like `Characteristic.Brightness` instead of an instance
        // of Characteristic. Coerce if necessary.
        if (typeof characteristic === 'function') {
            characteristic = new (Function.prototype.bind.apply(characteristic, arguments));
        }
        // check for UUID conflict
        for (var index in this.characteristics) {
            var existing = this.characteristics[index];
            if (existing.constructor.UUID === characteristic.constructor.UUID)
                throw new Error("Cannot add a Characteristic with the same UUID as another Characteristic in this Service: " + existing.UUID);
        }

        this.characteristics.push(characteristic);


        return characteristic;
    },

    removeCharacteristic: function (characteristic) {
        var targetCharacteristicIndex;

        for (var index in this.characteristics) {
            var existingCharacteristic = this.characteristics[index];

            if (existingCharacteristic === characteristic) {
                targetCharacteristicIndex = index;
                break;
            }
            }

        if (targetCharacteristicIndex) {
            this.characteristics.splice(targetCharacteristicIndex, 1);
            characteristic.removeAllListeners();

            this.emit('service-configurationChange', clone({service: this}));
        }
    },

    getCharacteristic: function (name) {
        // returns a characteristic object from the service
        // If  Service.prototype.getCharacteristic(Characteristic.Type)  does not find the characteristic,
        // but the type is in optionalCharacteristics, it adds the characteristic.type to the service and returns it.
        var index, characteristic;
        for (index in this.characteristics) {
            characteristic = this.characteristics[index];
            if (typeof name === 'string' && characteristic.Name === name) {
                return characteristic;
            }
            else if (typeof name === 'function' && ((characteristic instanceof name) || (name.UUID === characteristic.UUID))) {
                return characteristic;
            }
        }
        if (typeof name === 'function') {
            for (index in this.optionalCharacteristics) {
                characteristic = this.optionalCharacteristics[index];
                if ((characteristic instanceof name) || (name.UUID === characteristic.UUID)) {
                    return this.addCharacteristic(name);
                }
            }
        }
    },
    testCharacteristic: function (name) {
        // checks for the existence of a characteristic object in the service
        var index, characteristic;
        for (index in this.characteristics) {
            characteristic = this.characteristics[index];
            if (typeof name === 'string' && characteristic.displayName === name) {
                return true;
            }
            else if (typeof name === 'function' && ((characteristic instanceof name) || (name.UUID === characteristic.UUID))) {
                return true;
            }
        }
        return false;
    },
    setCharacteristic: function (name, value) {
        this.getCharacteristic(name).setValue(value);
        return this; // for chaining
    },
    // A function to only updating the remote value, but not firiring the 'set' event.
    updateCharacteristic: function (name, value) {
        this.getCharacteristic(name).updateValue(value);
        return this;
    },
    addOptionalCharacteristic: function (characteristic) {
        // characteristic might be a constructor like `Characteristic.Brightness` instead of an instance
        // of Characteristic. Coerce if necessary.
        if (typeof characteristic === 'function')
            characteristic = new characteristic();

        this.optionalCharacteristics.push(characteristic);
    },
    getCharacteristicByIID: function (iid) {
        for (var index in this.characteristics) {
            var characteristic = this.characteristics[index];
            if (characteristic.iid === iid)
                return characteristic;
        }
        }
    }
);


// Helpers
// -------

// Helper function to correctly set up the prototype chain, for subclasses.
// Similar to `goog.inherits`, but uses a hash of prototype properties and
// class properties to be extended.
Service.extend = function (protoProps, staticProps) {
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

module.exports = Service;
