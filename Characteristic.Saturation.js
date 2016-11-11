var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicSaturation = Characteristic.extend({
        constructor: function () {
            CharacteristicSaturation.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.FLOAT,
                unit: Characteristic.prototype.Units.PERCENTAGE,
                maxValue: 100,
                minValue: 0,
                minStep: 1,
                perms: [Characteristic.prototype.Perms.READ, Characteristic.prototype.Perms.WRITE]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.Saturation',
        displayName: 'Saturation',
        UUID: '0000002F-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicSaturation.Name, CharacteristicSaturation);
