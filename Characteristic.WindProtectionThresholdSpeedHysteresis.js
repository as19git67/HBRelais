var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicWindProtectionThresholdSpeedHysteresis = Characteristic.extend({
        constructor: function () {
            CharacteristicWindProtectionThresholdSpeedHysteresis.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.UINT8,
                unit: Characteristic.prototype.Units.KMPERHOUR,
                maxValue: 50,
                minValue: 0,
                minStep: 1,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.WindProtectionThresholdSpeedHysteresis',
        displayName: 'Hysteresis of Wind Protection Threshold Speed',
        UUID: '970AB84C-F06B-4304-856F-75B10B25B07C'
    }
);

Characteristics.register(CharacteristicWindProtectionThresholdSpeedHysteresis.Name, CharacteristicWindProtectionThresholdSpeedHysteresis);
