<template>
    <div class="earthComponent" id="earthComponent">
        <iframe id="iearth" src="/earth.html" />
        <NestLayer @drawNest="drawNest" @updateNest="updateNest"></NestLayer>
    </div>
</template>
<script>
    import NestLayer from "./nestlayer";
    export default {
        name: 'earth',
        data() {
            return {
                viewer: null,
                nestEntities: {},
                // SC: {"-1": "#147371", "0": "#147371", "1": "#65672e", "2": "#f00", "3": "#647477"},
                SC: {"-1": "#0f0", "0": "#0f0", "1": "#ff0", "2": "#f00", "3": "#647477"},
                pointer: false, // 鼠标形状是否手型
            }
        },
        components: {
            NestLayer
        },
        mounted() {
            // setTimeout(() => {
            //     let iwindow = document.getElementById('iearth').contentWindow;
            //     // console.log("window viewer:", iwindow);
            //     this.viewer = iwindow.viewer;
            //     this.Cesium = iwindow.Cesium;
            //     this.goHome(1);
            //     this.mouseControl();
            // }, 300);
            this.initEarth();
        },
        methods: {
            initEarth() {
                if(this.viewer) {
                    this.goHome(1);
                    this.mouseControl();
                    return;
                }
                setTimeout(() => {
                    let iwindow = document.getElementById('iearth').contentWindow;
                    // console.log("window viewer:", iwindow);
                    this.viewer = iwindow.viewer;
                    this.Cesium = iwindow.Cesium;
                    this.initEarth();
                }, 300);
            },
            drawNest(nlist) {
                let viewer = this.viewer, Cesium = this.Cesium;
                console.log("drawnest:", nlist);
                if(!viewer) {
                    console.log("this.viewer is null:", this.viewer, this.Cesium);
                    return false;
                }
                nlist.forEach(item => {
                    // console.log(item, item.lat, item.nestStatus);
                    let color = this.SC[item.nestStatus+""];
                    let enti = viewer.entities.add({
                        id: "nest," + item.uuid,
                        position: Cesium.Cartesian3.fromDegrees(item.lon, item.lat),
                        point: new Cesium.PointGraphics({
                            color: Cesium.Color.fromCssColorString(color),
                            pixelSize: 10,
                            // outlineColor: Cesium.Color.YELLOW,
                            // outlineWidth: 1,
                            // scaleByDistance : new Cesium.NearFarScalar(3e3, 0, 1, 0),
                        }),
                        label: {
                            text: item.nestName || "暂无",
                            font : '12pt Source Han Sans CN',    //字体样式
                            fillColor: Cesium.Color.WHITE, //Cesium.Color.fromCssColorString(color),        //字体颜色
                            verticalOrigin: Cesium.VerticalOrigin.CENTER,
                            pixelOffset: new Cesium.Cartesian2(0, -20),
                        }
                    });
                    this.nestEntities[item.uuid] = [enti, item.nestStatus];
                });
                return true;
            },
            updateNest(list) {
                // console.log("update:", this.nestEntities);

                if(!this.Cesium || !this.viewer) return;
                let Cesium = this.Cesium;
                list.forEach(item=>{
                    let cn = this.nestEntities[item.uuid];
                    if(cn && item.state !== cn[1]) {
                        this.nestEntities[item.uuid][1] = item.state;
                        console.log("update:", item);
                        let color = Cesium.Color.fromCssColorString(this.SC[item.state+""]);
                        cn[0].point.color = color;
                        // cn[0].label.fillColor = color;
                    }
                });
            },
            goHome(duration = 2.5) {
                let Cesium = this.Cesium,
                    viewer = this.viewer,
                    home = {
                        west: 107.72 / 180 * Math.PI,
                        north: 24.12 / 180 * Math.PI,
                        east: 116.42 / 180 * Math.PI,
                        south: 20.11 / 180 * Math.PI
                    };
                if(!this.viewer) {
                    console.log("this.viewer is null:", this.viewer, this.Cesium);
                    setTimeout(() => {
                        console.log("this.viewer after null:", this.viewer);
                    }, 10000);
                    return;
                }
                viewer.camera.flyTo({
                    destination: new Cesium.Rectangle(home.west, home.north, home.east, home.south),
                    duration: duration
                });
            },
            mouseControl() {
                let Cesium = this.Cesium, viewer = this.viewer, canvas = viewer.canvas;
                console.log('viewer canvas',viewer, canvas);

                let handler = new Cesium.ScreenSpaceEventHandler(canvas);
                //当鼠标左键点击时执行
                handler.setInputAction((movement) => {
                    if(viewer.selectedEntity) {
                        console.log("clicked entity：", viewer.selectedEntity);
                        let enti = viewer.selectedEntity, idf = enti._id.toString().split(",");
                        if(idf[0] === "nest") {
                            //点击基站图标
                            console.log("click nest:", enti._id);
                        }
                    }
                }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

                //鼠标移入事件
                // handler.setInputAction((movement) => {
                //     let pick = viewer.scene.pick(movement.endPosition);
                //     if (Cesium.defined(pick)) {
                //         if(!this.pointer) {
                //             console.log("mouse in");
                //             document.getElementById("earth").style.cursor = "pointer";
                //             this.pointer = true;
                //         }
                //     } else {
                //         if(this.pointer) {
                //             document.getElementById("earth").style.cursor = "default";
                //             this.pointer = false;
                //         }
                //     }
                // }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
            }
        }
    }
</script>
<style lang="scss" scoped>
    .earthComponent {
        width: 100%;
        height: calc(100% - .64rem);
        #earthContainer {
            width: 100%;
            height: 100%;
        };
        iframe {
            width: 100%;
            height: 100%;
            background-clip: content-box;
            border: 0;
        } 
    }
</style>