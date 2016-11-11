var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicName = Characteristic.extend({
        constructor: function () {
            CharacteristicName.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.STRING,
                perms: [Characteristic.prototype.Perms.READ]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.Name',
        displayName: 'Name',
        UUID: '00000023-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicName.Name, CharacteristicName);
