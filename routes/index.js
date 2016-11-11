var express = require('express');
var router = express.Router();
var _ = require('underscore');
var config = require('../config');
var Characteristic = require('../Characteristic');
var Characteristics = require('../Characteristics');
var Services = require('../Services');
var CharacteristicName = require('../Characteristic.Name');
var ServiceAlarm = require('../Service.Alarm');

/* GET home page. */
function buildRenderData(options) {
    var definitions = config.get('definitions');
    var accessoryUuid = definitions.uuid;
    var serviceDefinitions = definitions.services;

    // parse defined services
    var configuredAlarmServices = [];
    var serviceConfigurations = config.get('data').services;
    var configuredServicesCounts = {};
    var configuredServices = _.map(serviceConfigurations, function (serviceConfiguration) {
        var serviceClass = Services.byName[serviceConfiguration.service];
        if (serviceClass) {
            var service = new serviceClass({
                // minInstances: serviceConfiguration.minInstances,
                // maxInstances: serviceConfiguration.maxInstances,
                // inputsNeeded: serviceConfiguration.inputsNeeded,
                // outputsNeeded: serviceConfiguration.outputsNeeded,
                addresses: serviceConfiguration.addresses,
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

            service._assignIDs(accessoryUuid);

            if (serviceClass === ServiceAlarm) {
                configuredAlarmServices.push(service);
            }
            if (configuredServicesCounts[serviceClass.Name]) {
                configuredServicesCounts[serviceClass.Name]++;
            } else {
                configuredServicesCounts[serviceClass.Name] = 1;
            }
            return service;
        } else {
            throw new Error("Invalid Service specified in configuration: " + serviceConfiguration.service);
        }
    });

    var data = _.map(configuredServices, function (configuredService, idx) {
        var o = {};
        o.iid = configuredService.iid;
        o.service = configuredService.constructor.Name;
        o.displayName = configuredService.constructor.displayName;
        var serviceDefinition = serviceDefinitions[o.service];
        if (serviceDefinition.minInstances === 1 && serviceDefinition.maxInstances === 1) {
            o.readonly = true;
        } else {
            o.readonly = false;
        }
        o.characteristics = _.map(configuredService.characteristics, function (characteristic, idx) {
            var displayName = characteristic.constructor.displayName;
            var lookupList;
            var unit = characteristic.getUnitForDisplay();
            if (characteristic.props.format === Characteristic.prototype.Formats.ALARMS) {
                lookupList = [];
                _.each(configuredAlarmServices, function (alarmService) {
                    var cn = alarmService.getCharacteristic(CharacteristicName);
                    cn.getValue(function (err, value) {
                        lookupList.push({iid: alarmService.iid, displayName: value});
                    });
                });
            }
            var v;
            characteristic.getValue(function (err, value) {
                v = value;
            });
            return {
                characteristic: characteristic,
                name: characteristic.constructor.Name,
                iid: characteristic.iid,
                value: v,
                unit: unit,
                displayName: displayName,
                lookupList: lookupList
            }
        });
        return o;
    });
    var definedServices = [];
    _.each(config.get('definitions').services, function (o, k) {
        var serviceClass = Services.byName[k];
        if (serviceClass) {
            if (configuredServicesCounts[serviceClass.Name] === undefined || o.maxInstances === undefined || configuredServicesCounts[serviceClass.Name] < o.maxInstances) {
                definedServices.push({displayName: serviceClass.displayName, service: serviceClass.Name});
            }
        } else {
            throw new Error("Definitions in config file has unknown service " + k);
        }
    });
    return {definedServices: definedServices, configuredServices: data, options: options};
}

router.get('/', function (req, res, next) {
    var __ret = buildRenderData();

    res.render('index', {
        title: 'Device Configuration',
        definedServices: __ret.definedServices,
        configuredServices: __ret.configuredServices
    });
});

router.post('/', function (req, res, next) {
    var mustSave = false;
    var options = {};

    var __ret = buildRenderData();
    var configuredServices = __ret.configuredServices;

    if (req.body.btSaveDeviceConfig && req.body.btSaveDeviceConfig === 'save') {
        _.each(configuredServices, function (s, kS) {
            _.each(s.characteristics, function (c, idxC) {
                var inputName = c.iid;
                var oldValue = c.value;
                var editedVal = req.body[inputName];
                if (editedVal !== undefined) {
                    switch (c.characteristic.props.format) {
                        case Characteristic.prototype.Formats.STRING:
                            editedVal = editedVal.trim();
                            break;
                        case Characteristic.prototype.Formats.UINT8:
                            editedVal = parseInt(editedVal);
                            if (!(editedVal !== undefined && editedVal >= 0 && editedVal < 256)) {
                                // save new value only if in range
                                editedVal = oldValue;  // restore old value - don't save
                            }
                            break;
                        case Characteristic.prototype.Formats.INT:
                            editedVal = parseInt(editedVal);
                            if (editedVal === undefined) {
                                // save new value only if it was parsed as int successfully
                                editedVal = oldValue;  // restore old value - don't save
                            }
                            break;
                        case Characteristic.prototype.Formats.BOOL:
                            if (editedVal === undefined) {
                                // save new value only if it was parsed as int successfully
                                editedVal = oldValue;  // restore old value - don't save
                            } else {
                                editedVal = editedVal === 'true';
                            }
                            break;
                    }
                    if (editedVal !== oldValue) {
                        console.log("value of " + c.name + ' changed from ' + oldValue + ' to ' + editedVal);
                        c.value = editedVal;
                        mustSave = true;
                    }
                }
            });
        });

        if (mustSave) {
            // build config data
            var configData = {
                services: _.map(configuredServices, function (service, kS) {
                    var values = {};
                    _.each(service.characteristics, function (c, i) {
                        values[c.name] = c.value;
                    });
                    var s = {
                        service: service.service,
                        values: values
                    };
                    return s;
                })
            };
            config.set('definitions', config.get('definitions'));   // write out
            config.set('data', configData);
            config.save(function (err) {
                if (err) {
                    options.error = "Writing configuration failed";
                    console.log(options.error, err);
                } else {
                    options.saved = true;
                    console.log("Initial configuration saved");
                }
            });
        } else {
            options.nothingChanged = true;
        }
    }

    var __ret = buildRenderData(options);
    res.render('index', {
        title: 'Device Configuration',
        definedServices: __ret.definedServices,
        configuredServices: __ret.configuredServices,
        saved: __ret.options.saved
    });
});

module.exports = router;
