<template>
    <div></div>
</template>
<script>
    import L from 'leaflet';
    import R from 'leaflet-ant-path';
    import M from 'leaflet.chinatmsproviders';
    export default {
        name: 'maplayer',
        data() {
            return {
                layerGroup: L.layerGroup()
            }
        },
        props: ['map', 'nestListsd'],
        watch: {
            nestListsd: function(val) {
                this.renderLayer(this.map, val);
            }
        },
        methods: {
            initMap() {
                console.log(this.nestListsd);
                let map = L.map("map_containers", {
                    center: [23.144670469024245, 113.2913468815113],
                    zoom: 18,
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

                // 正射影像
                // L.tileLayer(
                //     `/geoserver/gwc/service/wmts?layer=imc%3A${orthographicString}&style=&tilematrixset=3857&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2F${imgType}&TileMatrix=3857%3A{z}&TileCol={x}&TileRow={y}`,
                //     orthoTileLayer
                // ).addTo(map);

                // 分类遮罩层
                // if (stationName === FURONGSTATION) {
                //     L.tileLayer(
                //         `/geoserver/gwc/service/wmts?layer=imc%3A${typeOrthoString}&style=&tilematrixset=3857&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fpng&TileMatrix=3857%3A{z}&TileCol={x}&TileRow={y}`,
                //         orthoTileLayer
                //     ).addTo(map);
                // }
                this.map = map;
                this.renderLayer(this.map, this.nestListsd);
                },
            // 渲染图层
            renderLayer(map, nestList) {
                console.log(this.nestListsd);
                // 先清空图层
                !!this.layerGroup && this.layerGroup.clearLayers()
                
                if (!!nestList && nestList.length) {
                    console.log(nestList);
                    nestList.map(nest => {
                        const tempIcon = L.divIcon({
                            className: 'icon-nest-marker',
                            // iconSize: [100, 100],
                            iconAnchor: [23, 23],
                            html: `
                                <div>
                                    <div>
                                        <img src="${require(`./images/nest-${nest.nestStatus === 0 ? 'normal' : nest.nestStatus === 1 ? 'active' : nest.nestStatus === 2 ? 'error' : 'unknown'}.png`)}" />
                                    </div>
                                    <div class="text">${nest.nestName}</div>
                                </div>
                            `
                        })

                        const tempMarker = L.marker([nest.lat, nest.lon], {
                            icon: tempIcon,
                            title: `点击${nest.nestName}进入监控`
                        }).on('click', () => {
                            this.$emit('showNestLive', nest);
                        })

                        this.layerGroup.addLayer(tempMarker);
                        return nest;
                    })

                    // map._sizeChanged = true;
                
                    map.addLayer(this.layerGroup)
                }
            },
        },
        beforeUpdate() {
            // console.log('updated', this.map, this.nestList);
        },
        mounted() {
            this.renderLayer(this.map, this.nestListsd)
        }
    }
</script>
<style lang="scss">
    .icon-nest-marker {
        text-align: center;
        vertical-align: middle;
        .text {
            width: .9rem;
            text-align: left;
            color: #fff;
            text-shadow: 0 0 .08rem #051D28;
            font-size: .13rem;
            position: relative;
            left: -.14rem;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
    }
</style>
