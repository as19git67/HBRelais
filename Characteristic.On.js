var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicOn = Characteristic.extend({
        constructor: function () {
            CharacteristicOn.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.BOOL,
                perms: [Characteristic.prototype.Perms.READ, Characteristic.prototype.Perms.WRITE]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.On',
        displayName: 'On',
        UUID: '00000025-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicOn.Name, CharacteristicOn);
