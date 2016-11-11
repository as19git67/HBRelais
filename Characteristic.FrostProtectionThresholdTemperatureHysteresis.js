var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicFrostProtectionThresholdTemperatureHysteresis = Characteristic.extend({
        constructor: function () {
            CharacteristicFrostProtectionThresholdTemperatureHysteresis.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.FLOAT,
                unit: Characteristic.prototype.Units.CELSIUS,
                maxValue: 50,
                minValue: 0,
                minStep: 1,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.FrostProtectionThresholdTemperatureHysteresis',
        displayName: 'Hysteresis of Frost Protection Threshold Temperature',
        UUID: 'A2679070-FC0E-4929-8A71-DFA0803ADA9E'
    }
);

Characteristics.register(CharacteristicFrostProtectionThresholdTemperatureHysteresis.Name, CharacteristicFrostProtectionThresholdTemperatureHysteresis);
