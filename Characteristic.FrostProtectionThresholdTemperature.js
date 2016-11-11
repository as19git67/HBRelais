var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicFrostProtectionThresholdTemperature = Characteristic.extend({
        constructor: function () {
            CharacteristicFrostProtectionThresholdTemperature.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.FLOAT,
                unit: Characteristic.prototype.Units.CELSIUS,
                maxValue: 10,
                minValue: -10,
                minStep: 1,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.FrostProtectionThresholdTemperature',
        displayName: 'Frost Protection Treshold Temperature',
        UUID: 'ECEB8DA5-76C6-487E-9503-684EF4B205B1'
    }
);

Characteristics.register(CharacteristicFrostProtectionThresholdTemperature.Name, CharacteristicFrostProtectionThresholdTemperature);
