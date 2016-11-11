var _ = require('underscore');
var Service = require('./Service');
var Services = require('./Services');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicFrostProtectionThresholdTemperature = require('./Characteristic.FrostProtectionThresholdTemperature');
var CharacteristicFrostProtectionThresholdTemperatureHysteresis = require('./Characteristic.FrostProtectionThresholdTemperatureHysteresis');
var CharacteristicWindProtectionThresholdSpeed = require('./Characteristic.WindProtectionThresholdSpeed');
var CharacteristicWindProtectionThresholdSpeedHysteresis = require('./Characteristic.WindProtectionThresholdSpeedHysteresis');


module.exports = ServiceAlarm = Service.extend({
        constructor: function (iid) {
            ServiceAlarm.__super__.constructor.call(this, iid);
            // Required Characteristics
            // this.addCharacteristic(CharacteristicCurrentPosition);
            // this.addCharacteristic(CharacteristicTargetPosition);
            // this.addCharacteristic(Characteristic.PositionState);

            // Optional Characteristics
            this.addOptionalCharacteristic(CharacteristicFrostProtectionThresholdTemperature);
            this.addOptionalCharacteristic(CharacteristicFrostProtectionThresholdTemperatureHysteresis);
            this.addOptionalCharacteristic(CharacteristicWindProtectionThresholdSpeed);
            this.addOptionalCharacteristic(CharacteristicWindProtectionThresholdSpeedHysteresis);
            this.addOptionalCharacteristic(CharacteristicName);
            // this.addOptionalCharacteristic(CharacteristicRainDetected);
        }
    },
    {
        Name: 'Service.Alarm',
        displayName: 'Alarm Service',
        UUID: '23696C90-F28A-4F23-BA05-6AA9014BEEF5'
    }
);

Services.register(ServiceAlarm.Name, ServiceAlarm);
