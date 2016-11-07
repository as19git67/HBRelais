var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicWindProtectionThresholdSpeed = Characteristic.extend({
        constructor: function () {
            CharacteristicWindProtectionThresholdSpeed.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.UINT8,
                unit: Characteristic.prototype.Units.KMPERHOUR,
                maxValue: 120,
                minValue: 0,
                minStep: 1,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        displayName: 'Wind Protection Threshold Speed', // wind speed threshold to move window covering into save pos
        UUID: 'B318891F-3B97-442B-89D7-971E08DC3384'
    }
);

Characteristics.register('Characteristic.WindProtectionThresholdSpeed', CharacteristicWindProtectionThresholdSpeed);
