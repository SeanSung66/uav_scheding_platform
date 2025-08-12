<template>
    <div class="measure" :style=" {width: measureIconShow ? '0.42rem' : '0' } ">
        <div
            class="mea-icon"
            @click="handleShowList"
            v-bind:title="'测量工具'"
            v-show="measureIconShow"
        >
            <img src="../../assets/images/measure.png" />
        </div>
        <div
            class="mea-list"
            v-if="showList"
            :class="{ toRight: direction === 'right' }"
            :style=" {right: measureIconShow ? '0.5rem': '-0.1rem' } "
        >
            <div v-for="(item, index) in typeList"
                :key="item.type"
                :class="{ mactive: active === item.type }"
                class="type-item"
                @click="handleClickItem(index, item)"
            >
                {{ item.name }}
            </div>
            <svg
                v-show="measureIconShow"
                t="1628147291010" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1444" width="200" height="200"><path d="M660.224 512L330.24 183.36a31.936 31.936 0 1 1 44.992-45.248l352.512 350.72 0.64 0.576a31.936 31.936 0 0 1 0 45.184s-0.512 0.32-0.64 0.576l-352.512 350.72a31.936 31.936 0 1 1-44.992-45.248L660.224 512z" p-id="1445" fill="#d4237a"></path></svg>
        </div>

    </div>
</template>

<script>
export default {
    data() {
        return {
            typeList: [
                {
                    name: "测距",
                    type: "distance"
                },
                {
                    name: "测面积",
                    type: "area"
                },
                {
                    name: "测高",
                    type: "high"
                },
                {
                    name: "三角测量",
                    type: "triangle"
                },
                {
                    name: "清除关闭",
                    type: "clear"
                }
            ],
            active: null,
            showPolygon:true,
            showList: false
        }
    },
    props: {
        viewerStr: {
            type: String,
            default: "viewer"
        },
        notMeasure: {
            type: Boolean,
            default: false
        },
        isAirPlan: {
            type: Boolean,
            default: false
        },
        direction: {
            type: String,
            default: 'left'
        },
        measureIconShow:{
          type:Boolean,
          default:true,
        },
        isMapping: {
            type: Boolean,
            default: false
        },

    },
    watch: {
        notMeasure(val) {
            if (val) {
                if (this.active) {
                    this.$message.success("测量已关闭");
                    this.active = null;
                }
                this.pointcloudMeasure(false);
            }
        }
    },
    mounted() {
        // this.viewer = window.viewer || window.viewerR;
        this.measureStore = {};
        this.measureList = {};
        this.showRemove = false;
    },
    updated() {

    },
    methods: {
        handleShowList() {
            this.showList = !this.showList;
            setTimeout(() => {
              if(!this.measureIconShow){
                let mes_list_dom = document.getElementsByClassName("mea-list")[0];
                if(mes_list_dom){
                    mes_list_dom.style.top="-1.6rem";
                }
              }else{
                if(this.showList){
                  let mes_list_dom = document.getElementsByClassName("mea-list")[0];
                  let mes_list_bottom_distance = screen.height - mes_list_dom.getBoundingClientRect().bottom - mes_list_dom.offsetHeight
                  if(mes_list_bottom_distance > -2){
                    mes_list_dom.style.top="0rem";
                    mes_list_dom.childNodes[5].style.top="0.1rem";
                  } else {
                    mes_list_dom.style.top="-1rem";
                    mes_list_dom.childNodes[5].style.top="1.1rem";
                  }
                }
              }
            }, 0);

        },
        handleClickItem(idx, item) {
            if (item.type === this.active) {
                // 重复点击情况下，关闭测量，不清除测量
                this.active = null;
                if ((this.measureStore + "") !== "{}") {
                    this.stopMeasure();
                }
                this.pointcloudMeasure(false, !this.isAirPlan);
                this.$emit('measureType', this.active);
                if (this.isAirPlan && this.notMeasure) {
                    this.$emit('continueAirPlan', true);
                }
                return;
            }
            if (item.type === "clear") {
                this.pointcloudMeasure(false, !this.isAirPlan);
                if (this.isAirPlan && this.notMeasure) {
                    this.$emit('continueAirPlan', true);
                }
                this.active = null;
                this.$emit('measureType', this.active);
                return;
            }
            if (this.active === null) {
                if(this.pointcloudMeasure(true)) {
                    this.active = item.type;
                    if (this.isAirPlan) {
                        this.$emit('continueAirPlan', false);
                    }
                }
            } else {
                this.clearCurentMeasure();
                this.active = item.type;
            }
            this.$emit('measureType', this.active);
        },
        // 计算两条线段的向量积(判断线段是否相交时使用)
        crossMul(v1,v2){
             return   v1.x*v2.y-v1.y*v2.x;
        },
        // 判断两个线段是否相交
        checkCross(p1x,p1y,p2x,p2y,p3x,p3y,p4x,p4y){
            let v1={x:p1x-p3x,y:p1y-p3y},
                v2={x:p2x-p3x,y:p2y-p3y},
                v3={x:p4x-p3x,y:p4y-p3y},
                v=this.crossMul(v1,v3)*this.crossMul(v2,v3)
            v1={x:p3x-p1x,y:p3y-p1y}
            v2={x:p4x-p1x,y:p4y-p1y}
            v3={x:p2x-p1x,y:p2y-p1y}
            return (v<=0&&this.crossMul(v1,v3)*this.crossMul(v2,v3)<=0)?true:false
        },
        /**测量开始 */
        pointcloudMeasure(flag, clear=true) {
            if (this.notMeasure && flag && !this.isAirPlan) {
                this.$message.warning("其他鼠标事件占用，测量开启失败");
                this.clearPCMeasure();
                this.$emit("measureState", true);
                return;
            }
            let viewer = window[this.viewerStr];
            if (!viewer) {
                console.log("无效的viewer！");
                this.$emit("measureState", true);
                return;
            }

            if (this.isMapping) {
                console.log("-----------正在标注，应该关闭");
                this.$parent.$refs.mappingTools.changeStatus(false);
            }

            let scene = viewer.scene;
            this.viewer = viewer;
            let handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
            // 保存或恢复当前handler
            if(this.handlerMeasure) {
                handler = this.handlerMeasure;
            } else {
                this.handlerMeasure = handler;
            }
            // 是否开启点云测量功能
            if(!flag) {
                if (!this.notMeasure) {
                    this.$message.success("测量已关闭");
                }
                handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
                handler.removeInputAction(Cesium.ScreenSpaceEventType.RIGHT_CLICK);
                handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
                clear && this.clearPCMeasure();
                this.active = null;
                this.$emit("measureState", false);
                return;
            }
            this.$message.success("测量已开启");
            this.$emit("measureState", true);

            // 监听左键鼠标点击
            handler.setInputAction((movement) => {
                // 在航点编辑模式，不测量
                if (this.notMeasure && !this.isAirPlan) {
                    return;
                }

                let feature = scene.pick(movement.position);
                    if (!Cesium.defined(feature)) {
                    console.log("no point picked");
                    // return;
                }
                // 点击的是移除按钮,或者其他entity
                if (feature && feature.id) {
                    if (feature.id.type === "pcMeasureRemove") {
                        this.clearPCMeasure(feature.id.idf);
                        return;
                    }
                }
                if (!this.measureStore.removeIcon) {
                    this.handleClickMeasurePoint(movement); // .content._pickId.key
                }
            }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

            // 监听右键鼠标点击
            handler.setInputAction(() => {
                if (this.notMeasure && !this.isAirPlan) {
                    return;
                }
                //
                this.stopMeasure();
            }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

            // 监听鼠标移动
            handler.setInputAction((movement) => {
                if (this.notMeasure && !this.isAirPlan) {
                    return;
                }
                let lng = null, lat = null, height = null;
                // console.log(movement);

                // scene.pickPosition方法拾取，不能拾取地形高度和点云
                if (scene.pickPositionSupported) {
                    let cartesian = scene.pickPosition(movement.endPosition);
                    if (Cesium.defined(cartesian)) {
                        let cartographic = Cesium.Cartographic.fromCartesian(cartesian);
                        height = cartographic.height;
                        lng = Cesium.Math.toDegrees(cartographic.longitude);
                        lat = Cesium.Math.toDegrees(cartographic.latitude);
                    }
                }
                // scene.globe.pick方法拾取地形，不论地形深度检测开启与否，不论加载的是默认地形还是别的地形数据
                if (!lng || !lat || height === null || height < -10) {
                    // camera.pickEllipsoid,不能拾取地形高度
                    // let ellipsoid = this.viewer.scene.globe.ellipsoid,
                    //     Pradius = this.viewer.camera.pickEllipsoid(movement.endPosition, ellipsoid),
                    //     cartographic = ellipsoid.cartesianToCartographic(Pradius);
                    // lng = Cesium.Math.toDegrees(cartographic.longitude);
                    // lat = Cesium.Math.toDegrees(cartographic.latitude);
                    // height = cartographic.height;
                    // if (height < -10) {
                    //     height = 0;
                    // }
                    // console.log("触发camera.pickEllipsoid方法拾取");

                    let tempRay = new Cesium.Ray(), tempPos = new Cesium.Cartesian3(),
                        ray = scene.camera.getPickRay(movement.endPosition, tempRay),
                        cartesian2 = scene.globe.pick(ray, scene, tempPos);

                    if (Cesium.defined(cartesian2)) {
                        let cartographic2 = Cesium.Cartographic.fromCartesian(cartesian2);
                        lng = Cesium.Math.toDegrees(cartographic2.longitude);
                        lat = Cesium.Math.toDegrees(cartographic2.latitude);
                        height = cartographic2.height;
                        // console.log("触发camera.pickEllipsoid方法拾取");
                    }
                }


                this.mousePos = { lng, lat, height };
                if (this.measureStore.coordList && this.measureStore.coordList.length) {
                    let len = this.measureStore.coordList.length;
                    if (this.active !== "high") {
                        this.measureStore.coordList[len-3] = lng;
                        this.measureStore.coordList[len-2] = lat;
                    }
                    this.measureStore.coordList[len-1] = height;
                    // debugger;
                    this.updateDistanceLabel();
                }

                // 判断面积测量中，是否有线段相交, 并依此控制多边形是够填充
                // ------------
                let pointList;
                if(this.measureList[this.measureStore.id]){
                    pointList = this.measureList[this.measureStore.id].coordList;
                    // console.log("鼠标移动事件:", pointList.length);
                    let len=pointList.length
                    let intersection = false;
                    // 获取当前点连接城的线段(不包括首尾相连的线， 其单独判断)
                    let lineList=[];
                    for(let i=0;i<len-3;i+=3){
                        lineList.push([pointList[i],pointList[i+1], pointList[i+3],pointList[i+4]])
                    }
                    if(len>9){
                        // 1、
                        for(let m=0;m<lineList.length-2; m++){
                            for(let n=m+2;n<lineList.length; n++){
                                // 判断line[m]和line[n]是否相交
                                if(this.checkCross(...lineList[m], ...lineList[n])){
                                    intersection=true;
                                    break;
                                }
                            }
                        }
                        // 2、判断收尾相连的线段是否和前边的线段（n-1)条有交点(去掉第一条线和最后一条线)
                        if(!intersection){
                            for(let j=3;j<pointList.length-6;j+=3){
                                if(this.checkCross(pointList[0],pointList[1],pointList[len-3],pointList[len-2],pointList[j],pointList[j+1],pointList[j+3],pointList[j+4] ) ){
                                    intersection=true;
                                    break
                                }
                            }
                        }

                    }
                    if(intersection){
                        this.showPolygon = false;
                        // 有交点
                    } else {
                        // 无交点
                        this.showPolygon = true;
                    }
                }
                if(this.measureStore.pathList){
                    if(!this.showPolygon){
                        if (this.measureStore.pathList[0]._polygon)
                        {
                            this.measureStore.pathList[0]._polygon.material.color = Cesium.Color.BLUE.withAlpha(0)
                        }
                        
                    }else {
                        if(this.measureStore.pathList[0]._polygon){
                            this.measureStore.pathList[0]._polygon.material.color = Cesium.Color.BLUE.withAlpha(0.2)
                        }
                    }
                }
            }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
            return true;
        },

        handleClickMeasurePoint(movement) {
            const scene = this.viewer.scene;
            if (!this.measureStore.id) {
                this.measureStore = {
                    id: new Date().getTime(),
                    pointList: [],
                    // labelList: [],
                    coordList: [],
                    pathList: [], // path包含label
                    totalLength: 0,
                    isRemove: false,
                }
                this.measureList[this.measureStore.id] = this.measureStore;
            }
            let { lng, lat, height } = this.mousePos;
            if (this.measureStore.coordList.length && this.active === "high") {
                lng = this.measureStore.coordList[0];
                lat = this.measureStore.coordList[1];
            }
            // console.log("click point info:", lng, lat, height);
            let text = null;
            if (this.active === "distance" && this.measureStore.coordList.length > 4) {
                // debugger;
                text = this.getTwoPointsDistance3D(this.measureStore.coordList, 2)
                    .reduce((prev, cur)=>{return prev + cur}, 0).toFixed(2) + "m";
                // console.log("text: ", text);
            }
            let point = this.viewer.entities.add({
                type:"measure",
                position: new Cesium.Cartesian3.fromDegrees(lng, lat, height),
                point: {
                    pixelSize: 6,
                    color: Cesium.Color.fromRgba(0xffffc11c)
                },
                label: text !== null ?
                    {
                        text,
                        font: '9px sans-serif',
                        fillColor: Cesium.Color.BLACK,
                        showBackground: true,
                        backgroundColor: Cesium.Color.WHITE,
                        verticalOrigin: Cesium.VerticalOrigin.top,
                        pixelOffset: new Cesium.Cartesian2(0, 20),
                        scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
                        disableDepthTestDistance: Number.POSITIVE_INFINITY
                    }
                : undefined
            });
            this.measureStore.pointList.push(point);
            this.measureStore.coordList.push(lng, lat, height);

            if (!this.measureStore.pathList.length) {
                // 第一次添加polygon或polyline
                this.measureStore.coordList.push(lng, lat, height);
                if(this.active==="area"){
                    this.addPolFirst();
                } else{
                    this.addLineFirst();
                }
                // this.updateDistanceLabel();
            } else {
                // 如果是三角测量或测高，则只测量一次
                if (this.active === "high" || this.active === "triangle") {
                    this.stopMeasure();
                }
            }
        },
        addPolFirst() {
            let id = this.measureStore.id;
            let path = this.viewer.entities.add({
                polyline: {
                    positions: new Cesium.CallbackProperty(() => {
                        let pointList = this.getLineCoordsById(id);
                        // if (this.active === "area") {
                            pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
                        // }
                        return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
                    }, false),
                    width: 1.5,
                    material: Cesium.Color.fromRgba(0xffffc11c),
                    // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,
                    clampToGround: this.active === "area" || "distance" ? true : false
                },
            });
            if (this.active === "area") {
                path.polygon = new Cesium.PolygonGraphics({
                    hierarchy: new Cesium.CallbackProperty(()=> {
                        let pointList = this.getLineCoordsById(id);
                        return new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList));
                    }, false),
                    fill: true,
                    material: Cesium.Color.BLUE.withAlpha(.2)
                });

            }

            this.measureStore.pathList.push(path);
        },
        addLineFirst() {
            let id = this.measureStore.id;
            let path = this.viewer.entities.add({
                polyline: {
                    positions: new Cesium.CallbackProperty(() => {
                        let pointList = this.getLineCoordsById(id);
                        return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
                    }, false),
                    width: 1.5,
                    material: Cesium.Color.fromRgba(0xffffc11c),
                    // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,
                    clampToGround: this.active === "area" || "distance" ? true : false
                },
            });
            this.measureStore.pathList.push(path);
        },
        updateDistanceLabel() {
            let len = this.measureStore.coordList.length,
                [lng, lat, height] = this.measureStore.coordList.slice(len-3),
                position = new Cesium.Cartesian3.fromDegrees(lng, lat, height),
                id = this.measureStore.id;
            let text = this.getTwoPointsDistance3D(this.measureStore.coordList, 2).reduce((prev, cur)=>{return prev + cur}, 0).toFixed(2) + "m";
            if (this.active === "area") {
                text = this.getAreaString(this.measureStore.coordList);
            }
            if (!this.measureStore.pathList[1]) {
                let label = this.addLabel(position, text);
                this.measureStore.pathList.push(label);
                if (this.active === "triangle") {
                    // 添加垂直和水平方向上的两条辅助线
                    for(let i=1; i<3; i++) {
                        let pointList = this.getLineCoordsById(id, i);
                        let dis = this.getTwoPointsDistance3D(pointList, 2)[0];
                        let hLine = this.viewer.entities.add({
                            position: new Cesium.Cartesian3.fromDegrees(
                                (pointList[0] + pointList[3]) / 2,
                                (pointList[1] + pointList[4]) / 2,
                                (pointList[2] + pointList[5]) / 2
                            ),
                            label: {
                                text: `${dis}m`,
                                font: '9px sans-serif',
                                fillColor: Cesium.Color.BLACK,
                                showBackground: true,
                                backgroundColor: Cesium.Color.WHITE,
                                backgroundPadding: Cesium.Cartesian2(1, 1),
                                outlineWidth: 4,
                                outlineColor: Cesium.Color.BLACK,
                                verticalOrigin: Cesium.VerticalOrigin.top,
                                pixelOffset: new Cesium.Cartesian2(0, 10),
                                scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
                                disableDepthTestDistance: Number.POSITIVE_INFINITY
                            },
                            polyline: {
                                positions: new Cesium.CallbackProperty(() => {
                                    let pointList1 = this.getLineCoordsById(id, i);
                                    return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList1);
                                }, false),
                                width: 1.5,
                                material: Cesium.Color.RED.withAlpha(.5),
                                disableDepthTestDistance: Number.POSITIVE_INFINITY,
                            },
                        });
                        this.measureStore.pathList.push(hLine);
                    }
                }
            } else {
                if (this.active === "triangle") {
                    let [lng2, lat2, height2] = this.measureStore.coordList.slice(0, 3);
                    position = new Cesium.Cartesian3.fromDegrees(
                        (lng + lng2) / 2,
                        (lat + lat2) / 2,
                        (height + height2) / 2
                    );
                    for(let i=1; i<3; i++) {
                        let pointList = this.getLineCoordsById(id, i);
                        let pos = Cesium.Cartesian3.fromDegrees(
                            (pointList[0] + pointList[3]) / 2,
                            (pointList[1] + pointList[4]) / 2,
                            (pointList[2] + pointList[5]) / 2
                        ),
                        dis = this.getTwoPointsDistance3D(pointList, 2)[0];
                        this.measureStore.pathList[i + 1].position = pos;
                        this.measureStore.pathList[i + 1].label.text = `${dis.toFixed(2)}m`;
                    }
                }
                this.measureStore.pathList[1].position = position;
                this.measureStore.pathList[1].label.text = `${text}`;
            }
        },
        addLabel(position, text) {
            let enti = this.viewer.entities.add({
                position,
                type:'measure',
                label: {
                    text,
                    font: '9px sans-serif',
                    fillColor: Cesium.Color.BLACK,
                    showBackground: true,
                    backgroundColor: Cesium.Color.WHITE,
                    verticalOrigin: Cesium.VerticalOrigin.top,
                    pixelOffset: new Cesium.Cartesian2(0, 20),
                    scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
                    disableDepthTestDistance: Number.POSITIVE_INFINITY
                }
            });
            return enti;
        },
        getLineCoordsById(id, flag=0) {
            if (flag === 0) {
                return this.measureList[id].coordList;
            }
            let [lng, lat, h, lng2, lat2, h2] = this.measureList[id].coordList;
            if (flag === 1) {
                return [lng2, lat2, h, lng, lat, h];
            }
            if (flag === 2) {
                return [lng2, lat2, h, lng2, lat2, h2];
            }
        },
        stopMeasure() {
            if (this.measureStore.id) {
                this.measureStore.coordList.pop();
                this.measureStore.coordList.pop();
                this.measureStore.coordList.pop();
                const len = this.measureStore.coordList.length;
                if(len > 3) {
                    this.updateDistanceLabel();
                    let removeIcon = this.viewer.entities.add({
                        type:"measure",
                        position: new Cesium.Cartesian3.fromDegrees(
                            this.measureStore.coordList[len-3],
                            this.measureStore.coordList[len-2],
                            this.measureStore.coordList[len-1]
                        ),
                        label: {
                            text: "X",
                            font: '14px sans-serif',
                            fillColor: Cesium.Color.RED,
                            showBackground: true,
                            backgroundColor: Cesium.Color.WHITE,
                            verticalOrigin: Cesium.VerticalOrigin.top,
                            pixelOffset: new Cesium.Cartesian2(0, -25),
                            scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
                            disableDepthTestDistance: Number.POSITIVE_INFINITY
                        }
                    });
                    removeIcon.type = "pcMeasureRemove";
                    removeIcon.idf = this.measureStore.id;
                    this.measureStore.removeIcon = removeIcon;
                    if (this.active === "distance") {
                        let pl = this.measureStore.pointList, enti = pl[pl.length - 1];
                        enti.label = undefined;
                    }
                } else {
                    this.clearPCMeasure(this.measureStore.id);
                }
                this.measureStore = {};
            }
        },
        clearPCMeasure(id) {
            if (id) {
                // const measureStore = this.measureList.filter(item => item.id === id)[0];
                const measureStore = this.measureList[id];
                if (measureStore) {
                    measureStore.pointList.forEach(point=>{
                        this.viewer.entities.remove(point);
                    });
                    measureStore.pathList.forEach(point=>{
                        this.viewer.entities.remove(point);
                    });
                    if (measureStore.removeIcon) {
                        this.viewer.entities.remove(measureStore.removeIcon);
                    }
                    measureStore.isRemove = true;
                }
            } else {
                Object.keys(this.measureList).forEach(key=>{
                    let measureStore = this.measureList[key];
                    measureStore.pointList.forEach(point=>{
                        this.viewer.entities.remove(point);
                    });
                    measureStore.pathList.forEach(point=>{
                        this.viewer.entities.remove(point);
                    });
                    if (measureStore.removeIcon) {
                        this.viewer.entities.remove(measureStore.removeIcon);
                    }
                });
                this.measureList = {};
                this.clearCurentMeasure();
                // // this.$emit("toggleRemoveBtn", false);
                // this.showRemove = false;
            }
            // this.showList = false;
        },
        clearCurentMeasure() {
            if(this.measureStore.id) {
                let id = this.measureStore.id;
                this.measureStore.pointList.forEach(point=>{
                    this.viewer.entities.remove(point);
                });
                this.measureStore.pathList.forEach(point=>{
                    this.viewer.entities.remove(point);
                });
                if (this.measureStore.removeIcon) {
                    this.viewer.entities.remove(this.measureStore.removeIcon);
                }
                this.measureStore = {};
                delete this.measureList[id];
            }
        },
        updateModelScale(scale) {
            const models = this.stores;
            Object.keys(models).forEach(key=>{
                let tileset = models[key],
                trans = tileset._root.transform;

                Object.keys(trans).forEach(tran=>{
                    trans[tran] *= scale;
                });
                // let res = this.Cesium.Matrix4.multiply(trans, scale, trans);
                // tileset._root.transform = res;
            });
        },
        /**测量结束 */
        // 计算两个点间三维距离
        getTwoPointsDistance3D(pointList, p=0) {
            if (pointList.length < 6) {
                return;
            }
            let geodesic = new Cesium.EllipsoidGeodesic();
            let distanceList = [];
            for (let i = 0; i < pointList.length - 3; i+=3) {
                let start = Cesium.Cartographic.fromDegrees(
                    pointList[i],
                    pointList[i + 1]
                );
                let end = Cesium.Cartographic.fromDegrees(
                    pointList[i + 3],
                    pointList[i + 4]
                );
                geodesic.setEndPoints(start, end);
                let dis = geodesic.surfaceDistance, h = pointList[i + 2] - pointList[i + 5];
                let dis1 = Math.sqrt( dis*dis + h*h );
                if (p > 0) {
                    dis1 = Number(dis1.toFixed(p));
                } else {
                    dis1 = Math.round(dis1);
                }
                distanceList.push(dis1);
            }
            return distanceList;
        },
        // 计算多边形的面积
        getAreaString(pointList) {
            let area = 0,
                projector = new Cesium.WebMercatorProjection();

            let list = pointList.map( (p, i) => {
                if(i % 3 === 0) {
                    let point = Cesium.Cartographic.fromDegrees(p, pointList[i+1]);
                    return projector.project(point);
                }
                return p;
            }).filter((p,i) => i % 3 === 0);

            let o = list[0];
            for(let i = 1; i < list.length - 1; i++) {
                let a = list[i];
                let b = list[i+1];
                area += (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
            }
            area = 0.5 * Math.abs(area);
            if (area>1000*1000) {
                area = `${(area / (1000 * 1000)).toFixed(3)}k㎡`
            } else {
                area = `${area.toFixed(2)}㎡`
            }
            return area;
        },
    }
}
</script>

<style lang="scss" scoped>
    .measure {
        position: relative;
        //width:.42rem;
        .mea-icon {
            display: flex;
            justify-content: center;
            // align-content: center;
            width: .4rem;
            height: .4rem;
            border-radius: 4px;
            line-height: .4rem;
            text-align: center;
            cursor: pointer;
            // @include borderSolid(1px, "mainColor");
            @include borderSolid(1px, "op5MainColor");
            // background: #051d28;
            color: rgba(255, 255, 255, 0.8);
            img {
                width: .3rem;
                height: .3rem;
                margin-top: .04rem;
            }
        }
        .mea-list {
            position: absolute;
            width: .9rem;
            max-height: 1.5rem;
            //right: 0.5rem;
            // top: -1.1rem;
            // top:-0rem;
            background: #051d28;
            @include borderSolid(1px, "op5MainColor");
            border-radius: 3px;
            .type-item {
                height: .28rem;
                line-height: .28rem;
                text-align: center;
                color: #fff;
                cursor: pointer;
            }
            .mactive {
                @include fontColor("mainColor");
            }
        }
        svg {
            position: absolute;
            width:0.18rem;
            height:.18rem;
            top:0.1rem;
            left:0.85rem;
            path {
                fill:rgba(17, 255, 241, 1);
            }
        }
        .toRight {
            left: 0.4rem;
        }
    }
</style>
