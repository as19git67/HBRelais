var _ = require('underscore');
var Characteristic = require('./Characteristic');
var Characteristics = require('./Characteristics');

module.exports = CharacteristicIdentify = Characteristic.extend({
        constructor: function () {
            CharacteristicIdentify.__super__.constructor.call(this);
            this.setProps({
                format: Characteristic.prototype.Formats.BOOL,
                perms: [Characteristic.prototype.Perms.WRITE]
            });
            this.value = this.getDefaultValue();
        }
    },
    {
        Name: 'Characteristic.Identify',
        displayName: 'Identify',
        UUID: '00000014-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Characteristics.register(CharacteristicIdentify.Name, CharacteristicIdentify);
