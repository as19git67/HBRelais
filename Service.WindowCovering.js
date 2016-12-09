var _ = require('underscore');
var Service = require('./Service');
var Services = require('./Services');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicTotalMoveTime = require('./Characteristic.TotalMoveTime');
var CharacteristicCurrentPosition = require('./Characteristic.CurrentPosition');
var CharacteristicTargetPosition = require('./Characteristic.TargetPosition');
var CharacteristicSecurePosition = require('./Characteristic.SecurePosition');
var CharacteristicAlarms = require('./Characteristic.Alarms');


module.exports = ServiceWindowCovering = Service.extend({
        constructor: function (options) {
            if (!options) {
                options = {};
            }
            if (!options.numberOfInputPinsNeeded) {
                options.numberOfInputPinsNeeded = 0;
            }
            if (!options.numberOfOutputPinsNeeded) {
                options.numberOfOutputPinsNeeded = 2;
            }
            ServiceWindowCovering.__super__.constructor.call(this, options);
            // Required Characteristics
            this.addCharacteristic(CharacteristicTotalMoveTime);
            this.addCharacteristic(CharacteristicCurrentPosition);
            this.addCharacteristic(CharacteristicTargetPosition);
            // this.addCharacteristic(Characteristic.PositionState);

            // Optional Characteristics
            // this.addOptionalCharacteristic(Characteristic.HoldPosition);
            // this.addOptionalCharacteristic(Characteristic.TargetHorizontalTiltAngle);
            // this.addOptionalCharacteristic(Characteristic.TargetVerticalTiltAngle);
            // this.addOptionalCharacteristic(Characteristic.CurrentHorizontalTiltAngle);
            // this.addOptionalCharacteristic(Characteristic.CurrentVerticalTiltAngle);
            this.addOptionalCharacteristic(CharacteristicAlarms);
            this.addOptionalCharacteristic(CharacteristicSecurePosition);
            this.addOptionalCharacteristic(CharacteristicName);
        }
    },
    {
        Name: 'Service.WindowCovering',
        displayName: 'Window Covering Service',
        UUID: '0000008C-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Services.register(ServiceWindowCovering.Name, ServiceWindowCovering);
