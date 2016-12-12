var nconf = require('nconf');
var _ = require('underscore');
var CharacteristicIdentify = require('./Characteristic.Identify');
var CharacteristicManufacturer = require('./Characteristic.Manufacturer');
var CharacteristicModel = require('./Characteristic.Model');
var CharacteristicName = require('./Characteristic.Name');
var CharacteristicSerialNumber = require('./Characteristic.SerialNumber');
var CharacteristicOn = require('./Characteristic.On');
var CharacteristicBrightness = require('./Characteristic.Brightness');
var CharacteristicSaturation = require('./Characteristic.Saturation');
var CharacteristicHue = require('./Characteristic.Hue');
var CharacteristicTotalMoveTime = require('./Characteristic.TotalMoveTime');
var CharacteristicSecurePosition = require('./Characteristic.SecurePosition');
var CharacteristicCurrentPosition = require('./Characteristic.CurrentPosition');
var CharacteristicTargetPosition = require('./Characteristic.TargetPosition');
var CharacteristicAlarms = require('./Characteristic.Alarms');
var CharacteristicFrostProtectionThresholdTemperature = require('./Characteristic.FrostProtectionThresholdTemperature');
var CharacteristicFrostProtectionThresholdTemperatureHysteresis = require('./Characteristic.FrostProtectionThresholdTemperatureHysteresis');
var CharacteristicWindProtectionThresholdSpeed = require('./Characteristic.WindProtectionThresholdSpeed');
var CharacteristicWindProtectionThresholdSpeedHysteresis = require('./Characteristic.WindProtectionThresholdSpeedHysteresis');
var ServiceAccessoryInformation = require('./Service.AccessoryInformation');
var ServiceLightbulb = require('./Service.Lightbulb.js');
var ServiceAlarm = require('./Service.Alarm');
var ServiceWindowCovering = require('./Service.WindowCovering');
var Characteristics = require('./Characteristics');
var Services = require('./Services');

// parse config into service/characteristic instances
function parseConfig() {
    var definitions = nconf.get('definitions');
    var accessoryUuid = definitions.uuid;

    // parse defined services
    var serviceConfigurations = nconf.get('data').services;
    var configuredServices = _.map(serviceConfigurations, function (serviceConfiguration) {
        var serviceClass = Services.byName[serviceConfiguration.service];
        if (serviceClass) {
            var service = new serviceClass({
                // minInstances: serviceConfiguration.minInstances,
                // maxInstances: serviceConfiguration.maxInstances,
                // numberOfInputPinsNeeded: serviceConfiguration.numberOfInputPinsNeeded,
                // numberOfOutputPinsNeeded: serviceConfiguration.numberOfOutputPinsNeeded,
                addresses: serviceConfiguration.addresses,
                numberOfInputPinsNeeded: serviceConfiguration.numberOfInputPinsNeeded,
                numberOfOutputPinsNeeded: serviceConfiguration.numberOfOutputPinsNeeded,
                usedInputPins: serviceConfiguration.usedInputPins,
                usedOutputPins: serviceConfiguration.usedOutputPins,
            });
            // add defined characteristics
            _.each(serviceConfiguration.values, function (cv, characteristicName) {
                var Characteristic = Characteristics.byName[characteristicName];
                var c = service.getCharacteristic(Characteristic);
                if (c) {
                    c.setValue(cv);
                } else {
                    throw new Error(characteristicName + ' not valid for service ' + serviceClass.Name);
                }
            });

            service._assignIDs(accessoryUuid, serviceConfiguration.uuid);

            return service;
        } else {
            throw new Error("Invalid Service specified in configuration: " + serviceConfiguration.service);
        }
    });

    return configuredServices;
}

nconf.argv().env().file({file: 'config.json'});

nconf.parseServiceConfig = parseConfig;

nconf.defaults({
    definitions: {
        inputs: 0,
        outputs: 32,
        uuid: '3D604641-6AD8-41E4-A5AF-8FBABAD7F48C',
        services: {
            'Service.AccessoryInformation': {
                characteristics: [
                    'Characteristic.Model', 'Characteristic.Manufacturer', 'Characteristic.SerialNumber'
                ],
                minInstances: 1,
                maxInstances: 1
            },
            'Service.Lightbulb': {
                characteristics: ['Characteristic.On', 'Characteristic.Name'],
            },
            'Service.Alarm': {  // needs address to listen for weather data
                characteristics: [
                    'Characteristic.Name',
                    'Characteristic.RainDetected',  // activate alarm when rain is detected
                    'Characteristic.FrostProtectionThresholdTemperature',    // activate alarm when temperature falls below
                    'Characteristic.FrostProtectionThresholdTemperatureHysteresis', // deactivate alarm when temperature > MinimalTemperature + MinimalTemperatureHysteresis
                    'Characteristic.WindProtectionThresholdSpeed',  // activate alarm when windspeed is greater than this value
                    'Characteristic.WindProtectionThresholdSpeedHysteresis' // deactivate alarm when windspeed falls below MaximalWindspeed - MaximalWindspeedHysteresis or windspeed = 0
                ],
                minInstances: 0,
                maxInstances: 2,
            },
            'Service.WindowCovering': {
                characteristics: [
                    'Characteristic.Name',  // static type
                    'Characteristic.TotalMoveTime', // move time in milliseconds to fully close window covering
                    'Characteristic.TargetPosition',
                    'Characteristic.CurrentPosition',
                    'Characteristic.PositionState', // Notification of movement
                    'Characteristic.HoldPosition',
                    'Characteristic.TargetHorizontalTiltAngle',
                    'Characteristic.CurrentHorizontalTiltAngle',
                    'Characteristic.SecurePosition',    // Position in % to be secure in strong to weather conditions - static type
                    'Characteristic.Alarms' // list of Service.Alarm objects (at least one active to trigger SecurePosition)
                ]
            }
        }
    },
    data: {
        services: [
            {
                service: 'Service.AccessoryInformation',
                uuid: '1',
                values: {
                    'Characteristic.Name': '32 Port Relay Module',
                    'Characteristic.Model': 'Rev-1',
                    'Characteristic.Manufacturer': 'Anton Schegg',
                    'Characteristic.SerialNumber': '3F4896981960'
                }
            },
            {
                service: 'Service.Alarm',
                uuid: '66792ffb-e573-4b6d-82c3-d56c27223175',
                values: {
                    'Characteristic.Name': 'Frostschutz Jalousie',
                    'Characteristic.FrostProtectionThresholdTemperature': 3,    // activate alarm when temperature falls below
                    'Characteristic.FrostProtectionThresholdTemperatureHysteresis': 2, // deactivate alarm when temperature > MinimalTemperature + MinimalTemperatureHysteresis
                    'Characteristic.WindProtectionThresholdSpeed': 10,  // activate alarm when windspeed is greater than this value
                    'Characteristic.WindProtectionThresholdSpeedHysteresis': 5 // deactivate alarm when windspeed falls below MaximalWindspeed - MaximalWindspeedHysteresis or windspeed = 0
                },
                addresses: ['HB.12', 'CAN.12.1'],
            },
            {
                service: 'Service.WindowCovering',
                uuid: '1f73f04f-3d51-4bdd-a606-a06be0459e51',
                values: {
                    'Characteristic.Name': 'Jalousie Esszimmer links',
                    'Characteristic.TotalMoveTime': 51000,  // 51 Sec
                    'Characteristic.SecurePosition': 100,   // 100% ist eingefahren
                    'Characteristic.Alarms': ['3D604641-6AD8-41E4-A5AF-8FBABAD7F48C|23696C90-F28A-4F23-BA05-6AA9014BEEF5'],
                },
                addresses: ['HB.12', 'CAN.12.2']
            }
        ]
    },
    "useIPv6": false,
    "MulticastIPv6Address": "FF05:23::23",
    "MulticastAddress": "224.0.23.23",
    "MulticastSocket": "3677"
});

module.exports = nconf;
