import h337 from '../../../../../public/heatmap.js';

const heatmampCavans = (function name(window, document) {
  // let div = document.createElement("div");
  // div.id = "heatmap";
  // console.log('heatmap', div, h337);
  let heatmapInstance = h337.create({
    container: document.querySelector('#heatmap')
  });
  console.log('heatmapInstance', heatmapInstance);

  let len = 300;
  let points = [];
  let max = 100;
  let width = 600;
  let height = 400;

  let latMin = 28.364807;
  let latMax = 40.251095;
  let lonMin = 94.389228;
  let lonMax = 108.666357;

  let dataRaw = [];
  for (let i = 0; i < len; i++) {
    let point = {
      lat: latMin + Math.random() * (latMax - latMin),
      lon: lonMin + Math.random() * (lonMax - lonMin),
      value: Math.floor(Math.random() * 100)
    };
    dataRaw.push(point);
  }
  for (let i = 0; i < len; i++) {
    let dataItem = dataRaw[i];
    let point = {
      x: Math.floor((dataItem.lat - latMin) / (latMax - latMin) * width),
      y: Math.floor((dataItem.lon - lonMin) / (lonMax - lonMin) * height),
      value: Math.floor(dataItem.value)
    };
    max = Math.max(max, dataItem.value);
    points.push(point);
  }

  let data = {
    max: max,
    data: points
  };
  console.log('heatmap data', data);
  heatmapInstance.setData(data);
  console.log('heatmapInstance', heatmapInstance);

  let canvas = document.getElementById('heatmap');
  return canvas;
})(window, document)

export default heatmampCavans
