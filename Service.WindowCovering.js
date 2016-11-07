var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Service = require('./Service');

ServiceWindowCovering = function(displayName, subtype) {
};


_.extend(ServiceWindowCovering.prototype, {
    constructor: function () {
        Service.call(this, displayName, '0000008C-0000-1000-8000-0026BB765291', subtype);

        // Required Characteristics
        this.addCharacteristic(Characteristic.CurrentPosition);
        this.addCharacteristic(Characteristic.TargetPosition);
        this.addCharacteristic(Characteristic.PositionState);

        // Optional Characteristics
        this.addOptionalCharacteristic(Characteristic.HoldPosition);
        this.addOptionalCharacteristic(Characteristic.TargetHorizontalTiltAngle);
        this.addOptionalCharacteristic(Characteristic.TargetVerticalTiltAngle);
        this.addOptionalCharacteristic(Characteristic.CurrentHorizontalTiltAngle);
        this.addOptionalCharacteristic(Characteristic.CurrentVerticalTiltAngle);
        this.addOptionalCharacteristic(Characteristic.ObstructionDetected);
        this.addOptionalCharacteristic(Characteristic.Name);

    },
});

module.exports = ServiceWindowCovering;
