var express = require('express');
var router = express.Router();
var _ = require('underscore');
var config = require('../config');
var Characteristics = require('../Characteristics');

/* GET home page. */
function buildRenderData(options) {
    var serviceDefinitions = config.get('definitions').services;
    var definedServices = _.map(serviceDefinitions, function (o, k) {
        o.service = k;  // add service key to object as attribute
        return o;
    });
    var configuredServices = _.map(config.get('data').services, function (o, k) {
        var serviceDefinition = serviceDefinitions[o.service];
        if (serviceDefinition.minInstances === 1 && serviceDefinition.maxInstances === 1) {
            o.readOnly = true;
        } else {
            o.readOnly = false;
        }
        o.characteristics = _.map(o.values, function (v, k) {
            var Characteristic = Characteristics.byName[k];
            var displayName = k;
            var unit = '';
            if (Characteristic) {
                displayName = Characteristic.displayName;
                var c = new Characteristic();
                unit = c.getUnitForDisplay();
            }
            return {
                characteristic: k,
                value: v,
                unit: unit,
                displayName: displayName
            }
        });
        return o;
    });
    return {definedServices: definedServices, configuredServices: configuredServices, options: options};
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
    var configData = config.get('data');

    if (req.body.btSaveDeviceConfig && req.body.btSaveDeviceConfig === 'save') {
        var definedServices = configData.services;
        // var servicesByIid  = {};
        // _.each(definedServices, function(o, k){
        //     o.service = k;
        //     servicesByIid[o.iid] = o;
        // });
        _.each(definedServices, function (s, k) {
            _.each(s.values, function (v, k) {
                var inputName = s.iid + '_' + k;
                var editedVal = req.body[inputName];
                if (editedVal !== undefined) {
                    var Characteristic = Characteristics.byName[k];
                    var c = new Characteristic();
                    switch (c.props.format) {
                        case Characteristic.prototype.Formats.STRING:
                            editedVal = editedVal.trim();
                    }
                    if (editedVal !== v) {
                        console.log("value of " + k + ' changed from ' + v + ' to ' + editedVal);
                        s.values[k] = editedVal;
                        mustSave = true;
                    }
                }
            });
        });

        if ( mustSave) {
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
