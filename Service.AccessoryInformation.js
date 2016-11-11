var _ = require('underscore');
var Service = require('./Service');
var Services = require('./Services');
var CharacteristicIdentify = require('./Characteristic.Identify');
var CharacteristicManufacturer = require('./Characteristic.Manufacturer');
var CharacteristicModel = require('./Characteristic.Model');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicSerialNumber = require('./Characteristic.SerialNumber');


module.exports = ServiceAccessoryInformation = Service.extend({
        constructor: function (iid) {
            ServiceAccessoryInformation.__super__.constructor.call(this, iid);
            // Required Characteristics
            this.addCharacteristic(CharacteristicIdentify);
            this.addCharacteristic(CharacteristicManufacturer);
            this.addCharacteristic(CharacteristicModel);
            this.addCharacteristic(CharacteristicName);
            this.addCharacteristic(CharacteristicSerialNumber);

            // Optional Characteristics
            // this.addOptionalCharacteristic(Characteristic.FirmwareRevision);
            // this.addOptionalCharacteristic(Characteristic.HardwareRevision);
            // this.addOptionalCharacteristic(Characteristic.SoftwareRevision);
            // this.addOptionalCharacteristic(Characteristic.AccessoryFlags);
        }
    },
    {
        Name: 'Service.AccessoryInformation',
        displayName: 'Accessory Information Service',
        UUID: '0000003E-0000-1000-8000-0026BB765291'    // Homekit UUID
    }
);

Services.register(ServiceAccessoryInformation.Name, ServiceAccessoryInformation);
