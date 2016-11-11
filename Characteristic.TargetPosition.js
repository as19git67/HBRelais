var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicTargetPosition = Characteristic.extend({
        constructor: function () {
            CharacteristicTargetPosition.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.UINT8,
                unit: Characteristic.prototype.Units.PERCENTAGE,
                maxValue: 100,
                minValue: 0,
                minStep: 0.1,
                perms: [Characteristic.prototype.Perms.READ, Characteristic.prototype.Perms.WRITE]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.TargetPosition',
        displayName: 'Target Position', // 100% is fully opened
        UUID: '0000007C-0000-1000-8000-0026BB765291'    // HomeKit UUID
    }
);

Characteristics.register(CharacteristicTargetPosition.Name, CharacteristicTargetPosition);
