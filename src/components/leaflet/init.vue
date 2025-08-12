<template>
  <div id="td_map_box" @click="change('map')"></div>
</template>
<script src="js/leaflet-ant-path.js" type="text/javascript" charset="utf-8"></script>
<script>
import L from "leaflet";
import R from "leaflet-ant-path";
import M from "leaflet.chinatmsproviders";
import "leaflet/dist/leaflet.css";

export default {
  data() {
    return {
      mapline: [],
      mapauto:[],
      layerGroup: L.layerGroup(),
      layerGroups: L.layerGroup(),
      polyline:null,
      polylined:null,
      rotate:null
    };
  },
  props: ["nestList", "Mapline",'Maplined','ChoseId','headDirection'],
  methods: {
    initMap(map,data) {
      console.log(this.nestList, "this.nestListthis.nestList");
      if(data){
        let map = L.map("td_map_box", {
        center: [data.lat, data.lon],
        zoom: 18,
        maxZoom: 21,
        attributionControl: false,
        zoomControl: false,
      });
      // 谷歌底图
      L.tileLayer(
        "http://mt{s}.google.cn/maps/vt/lyrs=s&v=w2.114&x={x}&y={y}&z={z}&s=Galil",
        {
          subdomains: "0123",
          maxZoom: 21,
          minZoom: 10
        }
      ).addTo(map);
      this.map = map;
      this.renderLayer(map, data);
      }
      else{
        let map = L.map("td_map_box", {
        center: [this.nestList.lat, this.nestList.lon],
        zoom: 18,
        maxZoom: 21,
        attributionControl: false,
        zoomControl: false,
      });
      // 谷歌底图
      L.tileLayer(
        "http://mt{s}.google.cn/maps/vt/lyrs=s&v=w2.114&x={x}&y={y}&z={z}&s=Galil",
        {
          subdomains: "0123",
          maxZoom: 21,
          minZoom: 10
        }
      ).addTo(map);
      this.map = map;
      this.renderLayer(this.map, this.nestList);
      }
      
    },
    change(dom) {
      this.$emit("changeFrontView", dom);
    },
    reflash() {
      setTimeout(() => {
        this.map.invalidateSize(true);
      }, 100);
    },
    renderLayer(map, nestList) {
      // 先清空图层
      !!this.layerGroup && this.layerGroup.clearLayers();
      const tempIcon = L.divIcon({
        className: "icon-nest-marker",
        // iconSize: [100, 100],
        iconAnchor: [23, 23],
        html: `
                <div>
                    <div>
                        <img src="${require(`../mapLayer/images/nest-${
                          nestList.nestStatus === 0
                            ? "normal"
                            : nestList.nestStatus === 1
                            ? "active"
                            : nestList.nestStatus === 2
                            ? "error"
                            : "unknown"
                        }.png`)}"  class="icons"/>
                    </div>
                    <div class="text">${nestList.nestName}</div>
                </div>
            `,
      });
      const tempMarker = L.marker([nestList.lat, nestList.lon], {
        icon: tempIcon,
      });
      this.layerGroup.addLayer(tempMarker);
      map.addLayer(this.layerGroup);
      
    },
    addline(map, nest) {
      // !!this.layerGroup && this.layerGroup.clearLayers();
      // console.log(nest);
      if(this.polyline!=null){
         map.removeLayer(this.polyline)
      }
      this.mapline.push(nest);
      if (nest.lat != 0 && nest != 0) {
        if (this.mapline.length > 2) {
          //  var latlngs =[[this.mapline[this.mapline.length-2].lat,this.mapline[this.mapline.length-2].lon],[this.mapline[this.mapline.length-1].lat,this.mapline[this.mapline.length-1].lon]]
          let latlngs = this.mapline;
          let color = this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2"
          this.polyline = L.polyline(latlngs, { color }).addTo(map);
        }
      }
      const tempIcon = L.divIcon({
        className: "icon-nest-marker",
        // iconSize: [100, 100],
        iconAnchor: [23, 23],
        html: `
                <div>
                    <div>
                        <img src="${require(`../mapLayer/images/wurenji.png`)}"  ref='feiji' class="icon"/>
                    </div>
                </div>
            `,
      });
      const tempMarker = L.marker(
        [
          this.mapline[this.mapline.length - 1].lat,
          this.mapline[this.mapline.length - 1].lon,
        ],
        {
          icon: tempIcon,
        }
      );
      this.layerGroup.addLayer(tempMarker);
      map.addLayer(this.layerGroup);
      document.getElementsByClassName('icon')[0].style.transform= 'rotate(' + (this.rotate) + 'deg)'
      this.reflash();
    },
    addhangxian(map, nest,id) {
      console.log(map, nest,id,this.polylined);
      this.mapauto = []
     if(this.polylined!=null){
        map.removeLayer(this.polylined)
        map.eachLayer(function (layer) { 
            if(layer.options.id=='1'){
              map.removeLayer(layer)
            }
        }); 
     }
         nest[id].forEach((item,i) => {
            let mapStart = [item.lat,item.lng]
            this.mapauto.push(mapStart)
              let latlngs = this.mapauto;
              this.circle =  L.circle(mapStart,{id:'1',color:'#00DDF6',fillColor:'#00DDF6',radius:1,fillOpacity:.5}).addTo(this.layerGroups)
          });
          this.polylined = L.polyline(this.mapauto, { color: "#FFFFFF",weight:2}).addTo(map);
          map.addLayer(this.layerGroups);
          this.reflash();
    },
    delMap(map){
       this.map.removeLayer(this.polylined)
       let that = this
       this.map.eachLayer(function(layer) { 
            if(layer.options.id=='1'){
              that.map.removeLayer(layer)
            }
        }); 
    }
  },
  mounted() {
    this.initMap();
  },
  created() {
    // this.initMap();
  },
  watch: {
    nestList: function (i, val) {
      console.log(i,val,'渲染');
      this.initMap(this.map, val);
    },
    Maplined: function (i, val) {
    },
    ChoseId:function(i,val){
      console.log(val,i);
        if(!i){
          this.addhangxian(this.map,this.Maplined,val)
        }
        else{
            this.addhangxian(this.map,this.Maplined,i)
        }
    },
    Mapline: function (val) {
      this.renderLayer(this.map, this.nestList);
       
      this.addline(this.map, val);
    },
    headDirection:function(i,val){
      console.log(i,val);
      this.rotate = i
      document.getElementsByClassName('icon')[0].style.transform= 'rotate(' + (this.rotate) + 'deg)'
    }
  },
};
</script>
<style lang="scss" scoped>
/deep/.icon{
  position: relative;
  left: .14rem;
  top: .15rem;
    transform:rotate(0);
}
/deep/.leaflet-bottom {
  display: none;
}
/deep/.leaflet-left {
  display: none;
}
</style>