//import (10 entires)
type: Feature
id: 0
geometry: Point (151.91, -23.44)
properties: Object (1 property)
station: HeronIsland
type: Feature
id: 0
geometry: Point (148.96, -20.35)
properties: Object (1 property)
station: HamiltonIsland
type: Feature
id: 0
geometry: Point (145.45, -14.67)
properties: Object (1 property)
station: LizardIsland
type: Feature
id: 0
geometry: Point (148.82, -20.25)
properties: Object (1 property)
station: DaydreamIsland
type: Feature
id: 0
geometry: Point (146.50, -18.63)
properties: Object (1 property)
station: OrpheusIsland
type: Feature
id: 0
geometry: Point (-149.78, -17.47)
properties: Object (1 property)
station: Moorea
type: Feature
id: 0
geometry: Point (-68.97, 12.12)
properties: Object (1 property)
station: CaracaoIsland
type: Feature
id: 0
geometry: Point (127.87, 26.64)
properties: Object (1 property)
station: SesokoIsland
type: Feature
id: 0
geometry: Point (109.47, 18.21)
properties: Object (1 property)
station: Sanya
type: Feature
id: 0
geometry: Point (-88.08, 16.80)
properties: Object (1 property)
station: CarrieBowCay


//start of code
// Global Variables
var distance = 800 // metres we are allowed to snorkel from the station

//set station location
//Heron
Map.setOptions('SATELLITE')
Map.setCenter( 151.914, -23.441, 17) // zoom
//Hamilton
Map.setOptions('SATELLITE')
Map.setCenter( 148.95757924, -20.34639327) // zoom
//Lizard
Map.setOptions('SATELLITE')
Map.setCenter( 145.44647541, -14.66767257) // zoom
//Daydream
Map.setOptions('SATELLITE')
Map.setCenter( 148.81555647, -20.25161732) // zoom
//Orpheus
Map.setOptions('SATELLITE')
Map.setCenter( 146.49992691, -18.63411616) // zoom
//Moorea
Map.setOptions('SATELLITE')
Map.setCenter( -149.826367, -17.490464) // zoom
//Caracao
Map.setOptions('SATELLITE')
Map.setCenter( -68.969444, 12.122222) // zoom
//Sesoko
Map.setOptions('SATELLITE')
Map.setCenter( 127.8661046, 26.63598) // zoom
//Sanya
Map.setOptions('SATELLITE')
Map.setCenter( 109.475, 18.217) // zoom
//Carrie Bow Cay
Map.setOptions('SATELLITE')
Map.setCenter( -88.081944, 16.802500) // zoom
//using Geometry imports set total 10 location points
	

// Research station locations
var field_stations = ee.FeatureCollection([
  Heron,
  Hamilton,
  Lizard,
  Daydream,
  Orpheus,
  Moorea,
  Caracao,
  Sesoko,
  Sanya,
  CarrieBowCay]);

print(field_stations);
//put in Allen Coral Atlas data
var aca = ee.Image('ACA/reef_habitat/v2_0');
//check data
print(aca);
//pickout only coral
//benthic class name: Coral/Algae, value is 15
var benthic = aca.select('benthic');
// 1 = coral/algae, 0 = everything else
var coral = benthic.eq(15);
// Mask non-coral pixels
coral = coral.selfMask();
//add layer coral
Map.addLayer(coral, {
  palette: ['FF6161']
}, 'Coral/Algae');
//buffer station
var buffered = ee.Feature(field_stations.first())
  .buffer(distance);


// Mapping a function

var bufferer = function(feature) {
  var buffered = feature.buffer(800);
  return buffered;
}
var bufferedStations = field_stations.map(bufferer);
// Check the results
print(bufferedStations);
// add layer station with buffer
Map.addLayer(bufferedStations.style({
  color: 'FFFF00',
  fillColor: '00000000',
  width: 2
}), {}, 'Buffered stations');

//calculate area of coral 
//by mutiply : number of pixels with coral and the area of pixels
var coral_area = coral
  .multiply(ee.Image.pixelArea())
  .reduceRegions({
    reducer: ee.Reducer.sum(),
    collection: bufferedStations,
    scale: 5
  });
print(coral_area, 'Coral area');

// Rank coral area around research stations
//false: start from biggest
//feature 9 :CarrieBowCay
var ranked_stations = coral_area.sort('sum', false);
print(ranked_stations, 'Ranked research stations');
//get table
Export.table.toDrive({
  collection: ranked_stations,
  description: 'exportToDrive',
  fileNamePrefix: 'research_stations',
  fileFormat: 'CSV'
});









