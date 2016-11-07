var _ = require('underscore');

function Service(displayName, UUID, subtype) {

    if (!UUID) throw new Error("Services must be created with a valid UUID.");

    this.displayName = displayName;
    this.UUID = UUID;
    this.subtype = subtype;
    this.iid = null; // assigned later by our containing Accessory
    this.characteristics = [];
    this.optionalCharacteristics = [];

    // every service has an optional Characteristic.Name property - we'll set it to our displayName
    // if one was given
    if (displayName) {
        // create the characteristic if necessary
        var nameCharacteristic =
            this.getCharacteristic(Characteristic.Name) ||
            this.addCharacteristic(Characteristic.Name);

        nameCharacteristic.setValue(displayName);
    }
}

Service.prototype.addCharacteristic = function(characteristic) {
    // characteristic might be a constructor like `Characteristic.Brightness` instead of an instance
    // of Characteristic. Coerce if necessary.
    if (typeof characteristic === 'function') {
        characteristic = new (Function.prototype.bind.apply(characteristic, arguments));
    }
    // check for UUID conflict
    for (var index in this.characteristics) {
        var existing = this.characteristics[index];
        if (existing.UUID === characteristic.UUID)
            throw new Error("Cannot add a Characteristic with the same UUID as another Characteristic in this Service: " + existing.UUID);
    }

    // listen for changes in characteristics and bubble them up
    characteristic.on('change', function(change) {
        // make a new object with the relevant characteristic added, and bubble it up
        this.emit('characteristic-change', clone(change, {characteristic:characteristic}));
    }.bind(this));

    this.characteristics.push(characteristic);

    this.emit('service-configurationChange', clone({service:this}));

    return characteristic;
}

Service.prototype.removeCharacteristic = function(characteristic) {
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

        this.emit('service-configurationChange', clone({service:this}));
    }
}

Service.prototype.getCharacteristic = function(name) {
    // returns a characteristic object from the service
    // If  Service.prototype.getCharacteristic(Characteristic.Type)  does not find the characteristic,
    // but the type is in optionalCharacteristics, it adds the characteristic.type to the service and returns it.
    var index, characteristic;
    for (index in this.characteristics) {
        characteristic = this.characteristics[index];
        if (typeof name === 'string' && characteristic.displayName === name) {
            return characteristic;
        }
        else if (typeof name === 'function' && ((characteristic instanceof name) || (name.UUID === characteristic.UUID))) {
            return characteristic;
        }
    }
    if (typeof name === 'function')  {
        for (index in this.optionalCharacteristics) {
            characteristic = this.optionalCharacteristics[index];
            if ((characteristic instanceof name) || (name.UUID === characteristic.UUID)) {
                return this.addCharacteristic(name);
            }
        }
    }
};

Service.prototype.testCharacteristic = function(name) {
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
}

Service.prototype.setCharacteristic = function(name, value) {
    this.getCharacteristic(name).setValue(value);
    return this; // for chaining
}

// A function to only updating the remote value, but not firiring the 'set' event.
Service.prototype.updateCharacteristic = function(name, value){
    this.getCharacteristic(name).updateValue(value);
    return this;
}

Service.prototype.addOptionalCharacteristic = function(characteristic) {
    // characteristic might be a constructor like `Characteristic.Brightness` instead of an instance
    // of Characteristic. Coerce if necessary.
    if (typeof characteristic === 'function')
        characteristic = new characteristic();

    this.optionalCharacteristics.push(characteristic);
}

Service.prototype.getCharacteristicByIID = function(iid) {
    for (var index in this.characteristics) {
        var characteristic = this.characteristics[index];
        if (characteristic.iid === iid)
            return characteristic;
    }
}

