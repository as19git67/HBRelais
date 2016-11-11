var _ = require('underscore');
var Service = require('./Service');
var Services = require('./Services');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicOn = require('./Characteristic.On');
var CharacteristicBrightness = require('./Characteristic.Brightness');
var CharacteristicHue = require('./Characteristic.Hue');
var CharacteristicSaturation = require('./Characteristic.Saturation');


module.exports = ServiceLightbulb = Service.extend({
        constructor: function (displayName, subtype) {
            ServiceLightbulb.__super__.constructor.call(this, displayName, subtype);

            // Required Characteristics
            this.addCharacteristic(CharacteristicOn);

            // Optional Characteristics
            this.addOptionalCharacteristic(CharacteristicBrightness);
            this.addOptionalCharacteristic(CharacteristicHue);
            this.addOptionalCharacteristic(CharacteristicSaturation);
            this.addOptionalCharacteristic(CharacteristicName);
        }
    },
    {
        Name: 'Service.Lightbulb',
        displayName: 'Light Bulb Service',
        UUID: '00000043-0000-1000-8000-0026BB765291'    // use HomeKit UUID
    }
);

Services.register(ServiceLightbulb.Name, ServiceLightbulb);
