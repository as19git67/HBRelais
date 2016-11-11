var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicBrightness = Characteristic.extend({
        constructor: function () {
            CharacteristicBrightness.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.INT,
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
        Name: 'Characteristic.Brightness',
        displayName: 'Brightness',
        UUID: '00000008-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicBrightness.Name, CharacteristicBrightness);
