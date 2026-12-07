// 1. Import data
var etopo = ee.Image('NOAA/NGDC/ETOPO1');
var bedrock = etopo.select('bedrock');
print(etopo);
//only ocean
Map.addLayer(bedrock, {
  min: -8000,
  max: 0,
  palette: ['081D58', '253494', '225EA8',
            '41B6C4', '7FCDBB', 'D6F0FF']
}, 'Bathymetry');

// Land
Map.addLayer(bedrock.gte(0).selfMask(), {
  palette: ['black']
}, 'Land');

//Hadal trenches and troughs (<-6000)

var hadal = bedrock.lt(-6000).selfMask();

Map.addLayer(hadal, {
  palette: ['7B2CBF']
}, 'Hadal trenches and troughs');

//Abyssal plains (-3000--6000 m)

var abyssal = bedrock.lte(-3000)
  .and(bedrock.gte(-6000))
  .selfMask();

Map.addLayer(abyssal, {
  palette: ['277DA1']
}, 'Abyssal plains');


//Continental and island slopes (-250--3000 m)

var continental = bedrock.lte(-250)
  .and(bedrock.gt(-3000))
  .selfMask();

Map.addLayer(continental, {
  palette: ['43AA8B']
}, 'Continental and island slopes');


// Submarine canyons (<-200 m, slope >6 degrees)
// Calculate slope
var slope = ee.Terrain.slope(bedrock);
// submarine canyons
var canyons = bedrock.lt(-200)
  .and(slope.gt(6))
  .selfMask();

Map.addLayer(canyons, {
  palette: ['F8961E']
}, 'Submarine canyons');
// Indian Ocean Tuna Commission management area

Map.addLayer(vents.style({
  color: 'FFFF00',
  fillColor: '00000000',
  width: 2
}), {}, 'HydrothermalVents');

// Create legend
var legend = ui.Panel({
  style: {
    position: 'bottom-left',
    padding: '8px 15px',
    backgroundColor: 'white'
  }
});

// Function to create legend rows
var makeRow = function(color, name) {

  var colorBox = ui.Label({
    style: {
      backgroundColor: color,
      padding: '8px',
      margin: '0 8px 4px 0'
    }
  });

  var description = ui.Label({
    value: name,
    style: {margin: '0 0 4px 0'}
  });

  return ui.Panel({
    widgets: [colorBox, description],
    layout: ui.Panel.Layout.Flow('horizontal')
  });
};

// Ecosystem legend
legend.add(makeRow('#000000', 'Land'));
legend.add(makeRow('#7B2CBF', 'Hadal trenches and troughs'));
legend.add(makeRow('#277DA1', 'Abyssal plains'));
legend.add(makeRow('#43AA8B', 'Continental and island slopes'));
legend.add(makeRow('#F8961E', 'Submarine canyons'));

// Vector legend
legend.add(makeRow('#FFFF00', 'Hydrothermal vents'));

// Add legend to the map
Map.add(legend);









