import L from "leaflet";
// import moveBtn from "../images/move_icon.png"
import markerBtn from "../images/marker2.png"
import plus from "../images/plus.png"
const MIN_SHOOT_TIME_INTERVAL = 2.0; 
let mixin = {
    data() {
        return {
            //
            rect: [],
            //无人机信息
            // drone: {
            //     // id: 0, //id
            //     // name: "", //型号中文名
            //     // model: "", //型号英文名
            //     speed: 15, //最大速度
            //     focalLength: 3.7, //焦距
            //     sensorWidth: 6.4, //传感器宽度
            //     sensorHeight: 4.8, //传感器高度
            //     pixelSizeWidth: 1.6, //像素点宽度
            //     // autoFlySpeed: 1,
            //     autoFlyLength: 0
            // },
            //航线参数
            routeOverlap: 60, //航向重叠度
            sideOverlap: 50, //旁向重叠度
            altitude: 75, //航线高度
            autoFlyLength: 76, // 起降高度
            routePointNumber: 0, //航线节点数
            startPoint: 1, //航线起点
            direction: 90, //航线方向
            baseLineHeight: 0, //航线基准面高度
            planMode: 1,
            Newposition: null,
            pointList: null,
            tiltAngle: -60,
            routeInfo: {
                area: 0,
                predictMiles: 0,
            },
            deltaTimeRate: 0.35,
            autoFlightSpeed: 15,
            droneSpeed: 15,
            highlightIdx: -1,
            deltaTime: 11,
            maxPointDistance: 3499,
            maxStackSize: 0,
            verticalSpeed: 2.7,  // 垂直方向上的速度
            turnAroundTime: 2.7,  // 航点处减速的时间
            minIntervalRoute: 150,  // 最小的架次航线增加时间
            surveyDatumAlt: 0
        }
    },
    props: {
        drone: {
            type: Object,
            default: {}
        },
        curPlanMode: {
            type: Number,
            default: 1
        }
    },
    watch: {
        curPlanMode(val) {
            this.planMode = val;
            this.reCalcRoute();
        }
    },
    computed: {
        // deltaTime() {
        //     // console.log("this.drone:", this.drone);
        //     return (this.drone.deltaTime || 30) * this.deltaTimeRate;
        // }
    },
    
    mounted: function () {
        this.orthHistory = [];
        this.curOrthIdx = -1;
    },
    methods: {
        initRoute(list=null) {
            // 航线和外侧多边形的两个变量要素：this.rect保存的是多边形的顶点信息，不包含中间虚拟点
            // 航线数据this.routePointList，在reCalcRout时得到。
            const { nestPosition, Cesium } = window, { viewer } = this, delta = 0.003;
            const orthEntityObj = { rectEnti: null, potList: [], curAirId: null, route: [], distLabelList: [] };
            this.orthEntityObj = orthEntityObj;
            if (this.rect.length === 0) {
                if (!list) {  // 新建模式
                    this.rect = [
                        [nestPosition[0]-delta, nestPosition[1]+delta],
                        // [nestPosition[0], nestPosition[1]+delta], // 虚拟点
                        [nestPosition[0]+delta, nestPosition[1]+delta],
                        // [nestPosition[0]+delta, nestPosition[1]],
                        [nestPosition[0]+delta, nestPosition[1]-delta],
                        // [nestPosition[0], nestPosition[1]-delta],
                        [nestPosition[0]-delta, nestPosition[1]-delta],
                        // [nestPosition[0]-delta, nestPosition[1]],
                    ];
                } else {  // 编辑模式
                    // this.rect = list.map(item=>[item.location.lng, item.location.lat]);
                    // let [ rectList, airList ] = list;
                    this.rect = list.split(",").map((pointString) => {
                        let xyString = pointString.split(" ");
                        return L.CRS.EPSG3857.unproject({
                        x: Number(xyString[0]),
                        y: Number(xyString[1]),
                        });
                    }).map(item=>[item.lng, item.lat]);
                }
            }
            // console.log("viewer && this.drone ", viewer, this.drone);
            this.planMode = 1;
            if (viewer && this.drone) {
                let rectEnti = viewer.entities.add({
                    polygon: {
                        hierarchy: new Cesium.CallbackProperty(()=> {
                            let pointList = this.getPositionById();
                            return new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(pointList));
                        }, false),
                        fill: true,
                        outline: false,
                        material: Cesium.Color.BLUE.withAlpha(.1),
                        // outlineColor: Cesium.Color.BLUE,
                        // outlineWidth: 2.0
                    },
                    polyline: {
                        positions: new Cesium.CallbackProperty(()=> {
                            let pointList = this.getPositionById(true);
                            return new Cesium.Cartesian3.fromDegreesArray([...pointList, pointList[0], pointList[1]]);
                        }, false),
                        width: 2,
                        material: Cesium.Color.fromBytes(55,152,216)
                    }
                });
                rectEnti.idf = { type: "orth", preIdx: -1, isRect: true, curId: -1 };
                this.viewer.flyTo(rectEnti, {duration: 0.5});
                orthEntityObj.rectEnti = rectEnti;
                
                this.refreshPoints(true);
                this.saveHistory(false);
                this.setMouseEventOrth();
                // if (list) {
                this.updateFlag = true;
                // }
                setTimeout(() => {
                    this.reCalcRoute(); // 防止矩形遮挡航线
                }, 100);
            } else {
                console.log("-----------------------reinit", this.drone, viewer);
                setTimeout(() => {
                    this.initRoute(list);
                }, 200);
            }
        },
        getPositionById(updateLabel = false) {
            let linePos = [...this.rect]; //.filter((item, index)=>index%2==0);
            linePos.push(linePos[0]);
            return linePos.flat();
        },
        changeCursor(val=null) {
            // move pointer
            const edom = document.getElementById("earth");
            if (val) {
                edom.style.cursor = val;
            } else {
                edom.style.cursor = "default";
            }
        },
        setMouseEventOrth() {
            let Cesium = this.Cesium,
                viewer = this.viewer,
                scene = viewer.scene,
                ellipsoid = scene.globe.ellipsoid;
            const handlerOrth = new Cesium.ScreenSpaceEventHandler(scene.canvas);
            this.handlerOrth = handlerOrth;
            this.isMovingOrthPoint = null; // 当前正在移动的点
            // 
            viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
            
            handlerOrth.setInputAction((movement)=>{
                let pick = viewer.scene.pick(movement.position);
                // console.log("pick:", pick, movement);
                if (pick && pick.id) {
                    // 地图发生操作，反馈到正射组件
                    if (pick.id.idf && pick.id.idf.type === "orth") {
                        let preId = pick.id.idf.curId;
                        this.highlight(null, false);
                        if (preId !== undefined && preId >= 0) {
                            this.highlightIdx = preId;
                        }
                        this.saveHistory(false);
                        this.setOrthAirLine("remove");
                    }
                }
            }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

            handlerOrth.setInputAction((movement)=>{
                if (scene.mode === Cesium.SceneMode.SCENE3D) {
                    return;
                }
                let pick = viewer.scene.pick(movement.position);
                if (pick && pick.id) {
                    if (pick.id.idf && pick.id.idf.type === "orth") {
                        viewer.scene.screenSpaceCameraController.enableTranslate = false; //锁定相机                        
                        this.isMovingOrthPoint = pick.id;
                        let preId = pick.id.idf.preIdx;
                        if (preId >= 0) { // 移动的是加号点
                            this.handleClickOrthPoint(pick.id); // 这里会对点进行重排，pick.id的值改变了
                            this.isMovingOrthPoint = this.getRectPointById(preId+1);
                        }
                        
                        if (pick.id && pick.id.idf.isRect) { // 移动的是多边形
                            let cartesian = viewer.camera.pickEllipsoid(movement.position, ellipsoid);
                            if (cartesian) {
                                let cartographic = ellipsoid.cartesianToCartographic(cartesian),
                                    longitude = Cesium.Math.toDegrees(cartographic.longitude),
                                    latitude = Cesium.Math.toDegrees(cartographic.latitude);
                                pick.id.idf.lng = longitude;
                                pick.id.idf.lat = latitude;
                            }
                        }
                        // 选中点高亮/取消高亮
                        if (this.isMovingOrthPoint.idf.curId >= 0) {
                            this.highlight(this.isMovingOrthPoint, true);
                        } else {
                            this.highlight(null, false);
                        }
                        document.addEventListener("mouseup", this.orthEventListener);
                        return;
                    } 
                    // else {
                    //     let cartesian = viewer.camera.pickEllipsoid(movement.position, ellipsoid);
                    //     if (cartesian) {
                    //         let cartographic = ellipsoid.cartesianToCartographic(cartesian),
                    //             longitude = Cesium.Math.toDegrees(cartographic.longitude),
                    //             latitude = Cesium.Math.toDegrees(cartographic.latitude);
                    //         console.log(this.pointInRoute(longitude, latitude));
                    //     }
                    // }
                } 
                this.highlight(null, false);
            }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

            handlerOrth.setInputAction((movement)=>{
                // 移到移动点上，变成手型
                let pick = viewer.scene.pick(movement.endPosition);
                // console.log("pick:", pick, movement);
                if (pick && pick.id) {
                    // 地图发生操作，反馈到正射组件
                    if (pick.id.idf && pick.id.idf.type === "orth") {
                        if (pick.id.idf.preIdx < 0) {
                            this.changeCursor("pointer");  // 移动到多边形或实心点
                            if (pick.id.idf.isRect) {
                                this.changeCursor("move"); // 移动到多边形
                            }
                        } else {
                            this.changeCursor("pointer"); // 移动到加号边界点
                        }
                    } else if (!this.isMovingOrthPoint) {
                        this.changeCursor();
                    }
                } else if (!this.isMovingOrthPoint) {
                    this.changeCursor();
                }
                if (!this.isMovingOrthPoint) {
                    return;
                }
                let cartesian = viewer.camera.pickEllipsoid(movement.endPosition, ellipsoid);
                if (cartesian) {
                    
                    let cartographic = ellipsoid.cartesianToCartographic(cartesian),
                        longitude = Cesium.Math.toDegrees(cartographic.longitude),
                        latitude = Cesium.Math.toDegrees(cartographic.latitude);
                    this.isMovingOrthPoint.position = Cesium.Cartesian3.fromDegrees(longitude, latitude);
                    let idx = this.isMovingOrthPoint.idf.curId;
                    if (idx < 0) { // 移动整体点
                        const { lng, lat } = this.isMovingOrthPoint.idf;
                        let dlng = longitude - lng, dlat = latitude - lat;
                        this.isMovingOrthPoint.idf.lng = longitude;
                        this.isMovingOrthPoint.idf.lat = latitude;
                        // 判断外多边形是否过长
                        let newRect = this.rect.map(item=>[item[0] + dlng, item[1] + dlat]);
                        if (this.farawayFromNest(newRect)) {
                            if (!this.exclude) {
                                this.$message.warning("航线超出基站范围，请在可达区域内规划!");
                                this.exclude = setTimeout(() => {
                                    this.exclude = null;
                                }, 3000);
                            }
                            return;
                        }
                        // 禁飞区检测
                        // console.log("newRect", newRect);
                        // 添加第一个点，形成闭环
                        newRect.push(newRect[0]);
                        let [flag, name] = this.settleBanFly(newRect);
                        if (flag === "banFly") {
                            this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
                            if (this.banfly) {
                                return;
                            }
                        } else if (flag === "banFlyHeight") {
                            this.$emit("showBanFlyWarning", name);
                        } else if (flag === "pass") {
                            this.$emit("showBanFlyWarning", "close");
                        }

                        this.rect.forEach(item=>{
                            item[0] = item[0] + dlng;
                            item[1] = item[1] + dlat;
                        });
                        if (this.saveRoutePotList) {
                            for (let i=0; i<this.saveRoutePotList.length; i++) {
                                let divOne = this.saveRoutePotList[i];
                                for(let j=0; j<divOne.length; j++) {
                                    divOne[j].lat += dlat;
                                    divOne[j].lng += dlng;
                                }
                            }
                        }
                    } else { // 移动单个点
                        if (this.farawayFromNest([[longitude, latitude]])) {
                            if (!this.exclude) {
                                this.$message.warning("航线超出基站范围，请在可达区域内规划!");
                                this.exclude = setTimeout(() => {
                                    this.exclude = null;
                                }, 3000);
                            }
                            return;
                        }
                        // 禁飞区检测
                        let test = [this.rect[idx-1] || this.rect[this.rect.length-1], [longitude, latitude], this.rect[idx+1] || this.rect[0]];
                        let [flag, name] = this.settleBanFly(test);
                        if (flag === "banFly") {
                            this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
                            if (this.banfly) {
                                return;
                            }
                        } else if (flag === "banFlyHeight") {
                            this.$emit("showBanFlyWarning", name);
                        } else if (flag === "pass") {
                            this.$emit("showBanFlyWarning", "close");   
                        }
                        this.rect[idx] = [longitude, latitude];
                    }
                    this.refreshPoints();
                    this.saveHistory();
                    if (idx < 0) {
                        this.reCalcRoute();
                    } else {
                        this.reCalcRoute();
                    }
                }
            }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

            handlerOrth.setInputAction(()=>{
                if (this.isMovingOrthPoint) {
                    setTimeout(() => {
                        // console.log("refreshAirRouteOrth in left up!!!");
                        this.refreshAirRouteOrth();
                    }, 100);
                    this.isMovingOrthPoint = null;
                    viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
                }
            }, Cesium.ScreenSpaceEventType.LEFT_UP);
        },
        orthEventListener() {
            // console.log("remove mouse move");
            this.isMovingOrthPoint = null;
            document.removeEventListener("mouseup", this.orthEventListener);
        },
        // 更新this.rect情况下，重画点entity
        refreshPoints(testBanFly = false) {
            const viewer = this.viewer;
            const apot = (lng, lat, isMiddle=false, flag) => {
                let enti = viewer.entities.add({
                    position: new Cesium.Cartesian3.fromDegrees(lng, lat, 0),
                    point: !isMiddle ? {
                        pixelSize: 21,
                        outlineColor: Cesium.Color.WHITE,
                        outlineWidth: 4,
                        color: Cesium.Color.WHITE, // 0xff58ca1f
                        scaleByDistance : new Cesium.NearFarScalar(500, 0.9, 3000, 0.5),
                    } : undefined,
                    billboard: isMiddle ? {
                        image: plus,
                        verticalOrigin: Cesium.VerticalOrigin.CENTER,
                        disableDepthTestDistance: Number.POSITIVE_INFINITY,
                        scaleByDistance: new Cesium.NearFarScalar(1000, 0.9, 50000, 0)
                    } : undefined
                });
                if (flag) {
                    // 
                    enti.point.color = Cesium.Color.fromBytes(29, 255, 241);
                    enti.point.outlineColor = Cesium.Color.WHITE;
                    this.highlightEnti = enti;
                }
                return enti;
            }

            // 测区边长标注
            let labelList = this.orthEntityObj.distLabelList, rate = 0.5;
            for(let i=0; i<labelList.length; i++) {
                this.viewer.entities.remove(labelList[i]);
            }
            let linePos = [...this.rect, this.rect[0]];
            this.orthEntityObj.distLabelList = [];
            for(let i=0; i<linePos.length-1; i++) {
                let text = this.getTwoPointsDistance3D([...linePos[i], this.altitude, ...linePos[i+1], this.altitude], 1)[0],
                    clng = (linePos[i][0]-linePos[i+1][0])*rate + linePos[i+1][0],
                    clat = (linePos[i][1]-linePos[i+1][1])*rate + linePos[i+1][1];
                // debugger;
                // console.log("line", clng, clat, this.altitude, text);
                let show = false, target = this.highlightIdx;
                if (target > -1) {
                    if (target > 0 && (i===target || (i+1) === target)) {
                        show = true;
                    }
                    if (target === 0 && (i===target || (this.rect.length-1) === i)) {
                        show = true;
                    }
                }
                let label = this.viewer.entities.add({
                    position: new Cesium.Cartesian3.fromDegrees(clng, clat, 0),
                    label: {
                        show, 
                        text: `${text}`,
                        font: "12px sans-serif",
                        verticalOrigin: Cesium.VerticalOrigin.TOP,
                        fillColor: Cesium.Color.BLACK,
                        showBackground: true,
                        backgroundColor: Cesium.Color.WHITE,
                        backgroundPadding: new Cesium.Cartesian2(2, 2),
                        pixelOffset: new Cesium.Cartesian2(0, 5),
                        scaleByDistance : new Cesium.NearFarScalar(8000, 1, 8001, 0),
                        disableDepthTestDistance: Number.POSITIVE_INFINITY
                    },
                });
                // label.idx = i;
                this.orthEntityObj.distLabelList.push(label);
            }

            // 清除原来的点
            this.orthEntityObj.potList.forEach(enti=>{
                viewer.entities.remove(enti);
            });
            this.orthEntityObj.potList = [];
            // 添加新的点
            let len = this.rect.length, list = [...this.rect, this.rect[0]];
                // bound = { west: 180, east: -180, north: -90, south: 90 };
            for(let i=0; i<len; i++) {
                let enti = apot(list[i][0], list[i][1], false, this.highlightIdx===i);
                enti.idf = { type: "orth", preIdx: -1, curId: i };
                
                // 中间点
                let entim = apot((list[i][0] + list[i+1][0]) / 2, (list[i][1] + list[i+1][1]) / 2, true);
                entim.idf = { type: "orth", preIdx: i };
                this.orthEntityObj.potList.push(enti, entim);

                // if (list[i][0] < bound.west) {
                //     bound.west = list[i][0];
                // }
                // if (list[i][0] > bound.east) {
                //     bound.east = list[i][0];
                // }
                // if (list[i][1] > bound.north) {
                //     bound.north = list[i][1];
                // }
                // if (list[i][1] < bound.south) {
                //     bound.south = list[i][1];
                // }
            }
            // 中心移动点
            // let entiMove = apot((bound.west + bound.east) / 2, (bound.north + bound.south) / 2, false, this.altitude);
            // entiMove.point.pixelSize = 0;
            // entiMove.billboard = new Cesium.BillboardGraphics({
            //     image: moveBtn,
            //     scaleByDistance: new Cesium.NearFarScalar(1000, 0.8, 50000, 0)
            // });
            // entiMove.idf = { type: "orth", preIdx: -1, curId: -1, lng: (bound.west + bound.east) / 2, lat: (bound.north + bound.south) / 2 };
            // this.orthEntityObj.potList.push(entiMove);
            if (testBanFly) {
                let [flag, name] = this.settleBanFly(this.rect);
                if (flag === "banFly") {
                    this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
                } else if (flag === "banFlyHeight") {
                    this.$emit("showBanFlyWarning", name);
                } else if (flag === "pass") {
                    this.$emit("showBanFlyWarning", "close");
                }
            }
        },
        farawayFromNest(points) {
            const { nestPosition } = window;
            let len = points.length, i = 0;
            while(i < len) {
                let dist = L.CRS.EPSG3857.distance({ lng: points[i][0], lat: points[i][1] }, { lng: nestPosition[0], lat: nestPosition[1] });
                if (dist > this.maxPointDistance) {
                    return true;
                }
                i++;
            }
            return false;
        },
        highlight(enti, flag) {
            if (flag) {
                // 
                this.highlightIdx = enti.idf.curId;
                // debugger;
                if (enti) {
                    if (this.highlightEnti) {
                        this.highlightEnti.point.color = Cesium.Color.WHITE;
                    }
                    this.highlightEnti = enti;
                    enti.point.color = Cesium.Color.fromBytes(29, 255, 241);
                    let target = this.highlightIdx;
                    // console.log("highlight", target);
                    this.orthEntityObj.distLabelList.forEach((item, i)=>{
                        item.label.show = false;
                        if (target > 0 && (i===target || (i+1) === target)) {
                            item.label.show = true;
                        }
                        if (target === 0 && (i===target || (this.rect.length-1) === i)) {
                            item.label.show = true;
                        }
                    });
                }
            } else {
                // console.log("no highlight");
                if (this.highlightIdx < 0) {
                    return;
                }
                if (this.highlightEnti) {
                    this.highlightEnti.point.color = Cesium.Color.WHITE;
                }
                this.highlightEnti = undefined;
                this.highlightIdx = -1;
                this.orthEntityObj.distLabelList.forEach(item=>{
                    item.label.show = false;
                });
            }
        },
        getRectPointById(id) {
            const list = this.orthEntityObj.potList, len = list.length;
            for (let i=0; i<len; i++) {
                let enti = list[i];
                if (enti.idf && enti.idf.curId === id) {
                    return enti;
                }
            }
            return null;
        },
        saveHistory(isDebounce=true) {
            // 保存历史
            if (!isDebounce) {                
                this.curOrthIdx += 1;
                this.orthHistory[this.curOrthIdx] = this.deepCopyOrth(this.rect);
                // console.log("after save: ", this.orthHistory, this.curOrthIdx);
                // 还有下一步的情况下重新操作，清除后面的记录
                this.orthHistory.length = this.curOrthIdx + 1;
            } else {
                if (this.orthTimer) {
                    clearTimeout(this.orthTimer);
                    this.orthTimer = null;
                } 
                this.orthTimer = setTimeout(() => {
                    this.saveHistory(false);
                }, 200);
                
                // this.orthTimer = setTimeout(() => {
                //     clearTimeout(this.orthTimer);
                //     this.orthTimer = null;
                // }, 200);
                // if (!this.orthTimer) {
                //     this.curOrthIdx += 1;
                //     this.orthHistory[this.curOrthIdx] = this.deepCopyOrth(this.rect);
                //     // 还有下一步的情况下重新操作，清除后面的记录
                //     this.orthHistory.length = this.curOrthIdx + 1;
                //     console.log("save this.orthHistory[this.curOrthIdx]: ", this.orthHistory, this.curOrthIdx);
                // } else {
                //     clearTimeout(this.orthTimer);
                //     this.orthTimer = setTimeout(() => {
                //         clearTimeout(this.orthTimer);
                //         this.orthTimer = null;
                //     }, 200);
                // }
            }
        },
        // 刷新航线
        reCalcRoute(calcAirRoute=true, firstCalc=true) {
            // console.log("reCalcRoute,,,,,,");
            if (!this.updateFlag) {
                return;
            }
            
            if (calcAirRoute) {
                let angle = this.direction + 90;
                //旁向距离 航向距离
                let sideGap = this.getTrackSpacing();
                let routeGap = this.getAirPointSpacing();
                let potList = this.getPolygonPointList();
                if (!potList) {
                    return;
                }
                // //更新航线节点序列
                this.routePointList = this.calcRoute(
                    potList,
                    angle,
                    sideGap,
                    routeGap
                );
            }
            // this.routePointList.forEach(item=>{
            //     console.log(item.lng, item.lat);
            // });
            if (!this.saveRoutePotList || this.saveRoutePotList.length===1) {
                this.saveRoutePotList = [this.routePointList];
            }
            
            // 重新计算速度, 检查是否划分架次
            let speed = this.calcSpeed(), 
                predictMiles = Number(this.getLength(this.routePointList)), 
                area = Number(this.getArea()),
                auto = this.getAutoFlyLength(this.routePointList),
                autoFlyTime = (auto[0] / this.autoFlightSpeed + auto[1] / this.verticalSpeed) / 60,  // 上升 + 水平飞行时间
                airTime = (predictMiles / speed + (this.routePointList.length - 1) * this.turnAroundTime) / 60;  // 航线匀速时间 + 航点转向时间
            this.autoFlyTime = autoFlyTime;
            this.droneSpeed = speed;
            if (airTime > (this.deltaTime - autoFlyTime)) {
                if (firstCalc) { // 第一次划分，判断总时间是否大于分割时间
                    this.maxStackSize = 0;
                    this.orthDivide(airTime);
                }
            } else {
                this.saveRoutePotList = [this.routePointList];
            }
            // debugger
            // console.log(`航高${this.altitude},旁向重叠度${this.sideOverlap},速度${this.calcSpeed()},起降高度${this.autoFlyLength},航向重叠度${this.routeOverlap},航线方向${this.direction},起降速度${this.autoFlightSpeed}`);
            let divideInfo = [], sumTime = 0, reCalc = false, splice = -1;
            // 计算每个架次的航线长
            for (let i=0; i<this.saveRoutePotList.length; i++) {
                let item = this.saveRoutePotList[i];
                if (item) {
                    let predictMiles = Number(this.getLength(item)), auto = this.getAutoFlyLength(item);
                    // 单架次时间 = 匀速航线时间 + home点到首个航点水平飞行时间 + home点上升时间 + 航点转向时间
                    let singleTime = (predictMiles / this.droneSpeed + auto[0] / this.autoFlightSpeed + 
                        auto[1] / this.verticalSpeed + (item.length - 1) * this.turnAroundTime); 
                    if (predictMiles > 1) {
                        divideInfo.push({ predictMiles, autoFlightMiles: auto[0], verticalMiles: auto[1], time: (singleTime / 60).toFixed(1) });
                        if (singleTime / 60 > this.deltaTime) {
                            reCalc = true;
                            // console.log("架次 ", i+1, "超过规定时间 ", singleTime / 60, this.deltaTime, item);
                        }
                        sumTime += singleTime;
                    } else {
                        splice = i;
                    }
                }
                // 
            };
            if (splice >= 0) {
                this.saveRoutePotList.splice(splice, 1);
            }
            // TODO：如果有一个架次超过规定时间，划分架次数加一重新划分，迭代直到所有架次都在规定时间内;
            // 但如果航线过长，可能迭代不终止，手动终止
            // if (reCalc) {
            //     // console.log("迭代：", this.maxStackSize);
            //     if (this.maxStackSize < 199) {
            //         this.maxStackSize += 1;
            //         this.orthDivide(sumTime / 60, this.saveRoutePotList.length + 1);
            //         // debugger;
            //         this.reCalcRoute(true, false);
            //     } else {
            //         console.log("划分架次过多，堆栈溢出！");
            //         this.$message.warning("划分架次过多，已重置！");
            //         this.setOrthAirLine("reset");
            //     }
            //     return;
            // }

            // 刷新地图航线
            this.refreshAirRouteOrth();
            // 将航线上传到外层组件，更新左侧航线信息
            this.$emit("pointNum", 
              this.routePointList.length, 
              [this.routePointList, [this.saveRoutePotList]], 
              this.deepCopyOrth(this.rect).map(item=>{return {lng: item[0], lat: item[1]}})
            );
            this.$emit("handle-orth-model", { predictMiles, area, speed, divideInfo, 
                allOrthTime: (sumTime / 60).toFixed(1) 
            });
            return divideInfo;
        },
        getLength(pointList) {
            // let pointList = this.routePointList;
            // pointList.forEach((item) => {
            //   item = this.gcj02towgs84(item[1], item[0]);
            // });
            // console.log(pointList,'changdudu');
            let length = 0;
            for (let i = 0, len = pointList.length; i < len - 1; i++) {
                length += L.CRS.EPSG3857.distance(pointList[i], pointList[i + 1]);
            }
            return length.toFixed(3);
        },
        //计算并返回多边形面积
        getArea() {
            let pointList = this.getPolygonPointList();
            let area = 0;
            //选取第一个点为o点
            let o = L.CRS.EPSG3857.project(pointList[0]);
            for (let i = 1, len = pointList.length; i < len; i++) {
                if (i + 1 === len) continue;
                let a = L.CRS.EPSG3857.project(pointList[i]);
                let b = L.CRS.EPSG3857.project(pointList[i + 1]);
                area += (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
            }
            return ((0.5 * Math.abs(area)) / 1000000).toFixed(2);
        },
        // 画航线
        refreshAirRouteOrth() {
            if (this.orthEntityObj.curAirId) {
                this.removeAirOrth();
            }
            this.orthEntityObj.curAirId = Date.now();
            this.drawAirOrth();
        },
        getCalculatedRoute(i, j) {
            // const pointList = [];
            // if (this.saveRoutePotList[j][i]) {
            //     pointList.push(this.saveRoutePotList[j][i].lng, this.saveRoutePotList[j][i].lat, this.altitude0,
            //         this.saveRoutePotList[j][i+1].lng, this.saveRoutePotList[j][i+1].lat, this.altitude0); // air height
            // } else {
            //     console.log("this.saveRoutePotList[j][i]: ", this.saveRoutePotList, j, i);
            // }
            // return pointList;

            const pointList = [];
            pointList.push(this.routePointList[i].lng, this.routePointList[i].lat, this.altitude,
                this.routePointList[i+1].lng, this.routePointList[i+1].lat, this.altitude); // air height
            return pointList;
        },
        removeAirOrth() {
            if (this.orthEntityObj.route) {
                this.orthEntityObj.route.forEach(item=>{
                    this.viewer.entities.remove(item);
                });
                this.orthEntityObj.route = [];
            }
        },
        
        drawAirOrth() {
            let Cesium = this.Cesium,
              viewer = this.viewer;

            if (!this.routePointList) {
              return;
            };
            // console.log("redraw point:", this.routePointList.length);
            //添加线
            let blue = [28, 123, 247];
            for(let i=0; i<this.saveRoutePotList.length; i++) {
                let path = viewer.entities.add({
                    polyline: {
                      positions: new Cesium.CallbackProperty(()=> {
                          let pointList = this.getCalculatedSaveRoute(i);
                          return Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
                      }, false),
                    //   positions: Cesium.Cartesian3.fromDegreesArrayHeights(lineCoord.flat()),
                      width: 2,
                      // material: Cesium.Color.fromRgba(0xffffc11c),
                      material: i % 2 ? Cesium.Color.fromBytes(...blue) : Cesium.Color.fromBytes(29, 255, 241),
                    //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
                    },
                    position: Cesium.Cartesian3.fromDegrees(this.saveRoutePotList[i][0].lng, this.saveRoutePotList[i][0].lat, (this.altitude - this.surveyDatumAlt)),
                    billboard: {
                        image: markerBtn,
                        scale: i === 0 ? 1.4 : 1,
                        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                        disableDepthTestDistance: Number.POSITIVE_INFINITY,
                        color: i % 2 ? Cesium.Color.fromBytes(...blue) : Cesium.Color.fromBytes(29, 255, 241),
                        scaleByDistance: new Cesium.NearFarScalar(1000, 0.8, 50000, 0)
                    },
                    label: {
                        text: "架次" + (i+1),
                        font: "13px sans-serif",
                        verticalOrigin: Cesium.VerticalOrigin.TOP,
                        fillColor: Cesium.Color.WHITE,
                        showBackground: true,
                        backgroundColor: Cesium.Color.DARKSLATEGRAY,
                        backgroundPadding: new Cesium.Cartesian2(1, 1),
                        pixelOffset: new Cesium.Cartesian2(0, 5),
                        scaleByDistance : new Cesium.NearFarScalar(4000, 1, 4001, 0)
                    },
                });
                this.orthEntityObj.route.push(path);
            }
        },
        getCalculatedSaveRoute(i) {
            let lineCoord = [], target = this.saveRoutePotList[i]; 
            for (let i=0; i<target.length; i++) {
                let item = target[i];
                lineCoord.push(item.lng, item.lat, (this.altitude - this.surveyDatumAlt));
            }
            return lineCoord;
        },
        calcRoute(polygonPointList, angle, sideGap, routeGap) {
            let { deltaLat, deltaLng } = this.transMeterToDegree(
              sideGap,
              routeGap,
              polygonPointList
            );
            //倾斜摄影模式
            let planMode = this.planMode,
              latOffset = 0,
              lngOffset = 0;
            if (planMode > 1) {
              if (planMode > 3) {
                angle -= 90;
              }
              let offset = this.getOffset(polygonPointList[0], angle, planMode);
              latOffset = offset.latOffset;
              lngOffset = offset.lngOffset;
            }
            //多边形旋转angle度
            polygonPointList = this.rotatePointList(polygonPointList, angle);
      
            //查找多边形的纬度的最大最小值
            let maxLat = polygonPointList[0].lat,
              minLat = polygonPointList[0].lat;
            for (let i = 1; i < polygonPointList.length; i++) {
              if (polygonPointList[i].lat > maxLat) maxLat = polygonPointList[i].lat;
              if (polygonPointList[i].lat < minLat) minLat = polygonPointList[i].lat;
            }
      
            //获取第一条航线的纬度
            // let currentLat = (minLat + deltaLat > maxLat) ? (minLat+maxLat)/2 : minLat+deltaLat;
            let currentLat = minLat + ((maxLat - minLat) % deltaLat) / 2;
            let routePointList = []; //航线结果数组
            let isLeftToRight = false; //平行航线方向
      
            //遍历以delta密度分布的所有平行航线，求出与多边形的交点
            while (currentLat < maxLat) {
              //
              let minLng = 200,
                maxLng = -200;
              //遍历所有的多边形节点
              for (let i = 0; i < polygonPointList.length; i++) {
                let j = i + 1 === polygonPointList.length ? 0 : i + 1;
                if (
                  (polygonPointList[i].lat > currentLat &&
                    polygonPointList[j].lat < currentLat) ||
                  (polygonPointList[i].lat < currentLat &&
                    polygonPointList[j].lat > currentLat)
                ) {
                  //i和j的连线与当前平行航线存在交点
                  //                            b .
                  //                             /|
                  //                           /  |
                  //                    c    /    |
                  //       --------------- .----------------  currentLat
                  //                     / |      |
                  //                   /   |      |
                  //                 /_____|______|
                  //              a `
                  //
                  //              c.lat - a.lat       b.lat - a.lat
                  //             ———————————————  =  ———————————————
                  //              c.lng - a.lng       b.lng - a.lng
                  //
                  //              c.lng = a.lng + (c.lat - a.lat) * (b.lng - a.lng) / (b.lat - a.lat)
                  //              c.lat = currentLat
      
                  let a = [polygonPointList[i].lat, polygonPointList[i].lng];
                  let b = [polygonPointList[j].lat, polygonPointList[j].lng];
                  let cLat = currentLat;
                  let thisLng = a[1] + ((cLat - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);
      
                  //凹多边形存在多个交点  取最大最小的两个
                  if (thisLng > maxLng) maxLng = thisLng;
                  if (thisLng < minLng) minLng = thisLng;
                }
              }
              //根据航线方向把两个交点push进结果数组
              //if(minLng+deltaLng <= maxLng-deltaLng) {
              deltaLng = 0;
              if (isLeftToRight) {
                routePointList.push({ lat: currentLat, lng: minLng + deltaLng });
                routePointList.push({ lat: currentLat, lng: maxLng - deltaLng });
              } else {
                routePointList.push({ lat: currentLat, lng: maxLng - deltaLng });
                routePointList.push({ lat: currentLat, lng: minLng + deltaLng });
              }
              // } else {
              //   routePointList.push({lat:currentLat,lng:(minLng+maxLng)/2});
              // }
              isLeftToRight = !isLeftToRight;
              //currentLat = MyRoute.getNextLatLine(currentLat, delta);
              currentLat += deltaLat;
            }
      
            //把航线旋转-angle度进行还原
            return this.rotatePointList(routePointList, -1 * angle).map((p) => ({
              lat: p.lat + latOffset,
              lng: p.lng + lngOffset,
            }));
        },
        //计算倾斜摄影偏移距离
        getOffset(latlngPoint, angle, planMode) {
            // let defaultAngle = (50 / 180) * Math.PI,
            let defaultAngle = (this.tiltAngle / 180) * Math.PI,
            distance = (this.altitude - this.surveyDatumAlt) * Math.tan(defaultAngle),
            merPoint = L.CRS.EPSG3857.project(latlngPoint),
            // direction = (angle / 180) * Math.PI,
            direction = ((angle + 90) / 180) * Math.PI,
            targetPoint = {
                x: merPoint.x + distance * Math.cos(direction),
                y: merPoint.y + distance * Math.sin(direction),
            },
            targetLatlng = L.CRS.EPSG3857.unproject(targetPoint);
    
            switch (planMode) {
            case 1: 
                return { latOffset: 0, lngOffset: 0 };
            case 2:
                return {
                latOffset: latlngPoint.lat - targetLatlng.lat,
                lngOffset: latlngPoint.lng - targetLatlng.lng,
                };
            case 3:
                return {
                latOffset: targetLatlng.lat - latlngPoint.lat,
                lngOffset: targetLatlng.lng - latlngPoint.lng,
                };
            case 4:
                return {
                latOffset: latlngPoint.lat - targetLatlng.lat,
                lngOffset: latlngPoint.lng - targetLatlng.lng,
                };
            case 5:
                return {
                latOffset: targetLatlng.lat - latlngPoint.lat,
                lngOffset: targetLatlng.lng - latlngPoint.lng,
                };
            default:
                return { latOffset: 0, lngOffset: 0 };
            }
        },
        transMeterToDegree(sideGap, routeGap, pointList) {
            let minIndex = 0;
            for (let i = 1, len = pointList.length; i < len; i++) {
              if (pointList[i].lat < pointList[minIndex].lat) {
                minIndex = i;
              }
            }
      
            let toEPSG3857 = L.CRS.EPSG3857.project(pointList[minIndex]);
            let fromEPSG3857 = L.CRS.EPSG3857.unproject({
              x: toEPSG3857.x + routeGap,
              y: toEPSG3857.y + sideGap,
            });
      
            return {
              deltaLat: fromEPSG3857.lat - pointList[minIndex].lat,
              deltaLng: fromEPSG3857.lng - pointList[minIndex].lng,
            };
        },
        rotatePointList(pointList, angle) {
            //度数转弧度
            let arc = (angle * Math.PI) / 180;
            //以经纬度[0,0]处作为原点进行旋转
            return pointList.map((item) => ({
              lat: item.lat * Math.cos(arc) + item.lng * Math.sin(arc),
              lng: item.lng * Math.cos(arc) - item.lat * Math.sin(arc),
            }));
        },
        getPhotoWidth() {
            return ((this.altitude - this.surveyDatumAlt) * this.drone.sensorWidth) / this.drone.focalLength;
        },
        //计算航线间距
        getTrackSpacing() {
            return this.getPhotoWidth() * (1.0 - this.sideOverlap / 100);
        },
        getPhotoHeight() {
            return ((this.altitude - this.surveyDatumAlt) * this.drone.sensorHeight) / this.drone.focalLength;
        },
        //计算两个曝光点之间的距离
        getAirPointSpacing() {
            return this.getPhotoHeight() * (1.0 - this.routeOverlap / 100);
        },
        //返回多边形节点数组，过滤奇数点(从0开始)
        getPolygonPointList() {
            return this.rect.
            // filter((item, index) => !(index % 2)).
            map(item=>{
                return {
                    lng: item[0],
                    lat: item[1]
                }
            });
        },
        // 调节航线参数，改变航线形态
        toggleOrthLine(item, flag=true) {
            if (item.type==="destroy") {
                this.destroyOrth();
            } else if (item.type === "direction" || item.type === "lineAlt" || 
                item.type === "routeOverlap" || item.type === "sideOverlap") {
                if (item.type === "lineAlt") {
                    this.altitude = item.value;
                    if (this.altitude >= this.autoFlyLength) {
                        this.autoFlyLength = this.altitude + 1;
                    }
                } else {
                    this[item.type] = item.value;
                }
                flag && this.reCalcRoute();
            } else if (item.type === "takeOffLandAlt") {
                    this.autoFlyLength = item.value;
                    if (this.altitude >= this.autoFlyLength) {
                        this.autoFlyLength = this.altitude + 1;
                    }
                    this.calOrthAutoFly(this.routePointList);
                flag && this.reCalcRoute();
            } else { // autoFlightSpeed, droneSpeed, deltaTime
                this[item.type] = item.value;
                flag && this.reCalcRoute();
            }
        },
        // 架次划分-等距划分
        orthDividePre(time, input=null) {
            if (!this.updateFlag) {
                return;
            }
            let dis = [], sum = 0;
            for(let i=0; i<this.routePointList.length-1; i++) {
                let disOne = Number(this.getLength([this.routePointList[i], this.routePointList[i+1]]));
                dis.push(disOne);
                sum += disOne;
            }
            let num1 = Math.ceil(time / (this.deltaTime - this.autoFlyTime)), 
              i = 1, 
              curSum = 0,
              saveRoutePotList = [[]];
            if (input !== null) {
                num1 = input;
            }
            
            let num = sum / num1; // 每段的长度
            
            dis.forEach((item, index)=>{
                saveRoutePotList[i-1].push(this.routePointList[index]);
                curSum += item;
                if (curSum > (num*i)) {
                    let rate = 1 - (curSum - num*i) / item;
                    let lng = this.routePointList[index].lng + rate * (this.routePointList[index+1].lng - this.routePointList[index].lng),
                        lat = this.routePointList[index].lat + rate * (this.routePointList[index+1].lat - this.routePointList[index].lat);
                    saveRoutePotList[i-1].push({ lng, lat });
                    saveRoutePotList[i] = [{ lng, lat }];
                    i += 1;
                }
            });
            
            saveRoutePotList[i-1].push(this.routePointList[this.routePointList.length - 1]);
            this.saveRoutePotList = saveRoutePotList;
            // console.log("totaltime:", num1, this.autoFlyTime, saveRoutePotList);
        },
        // 架次划分-等时划分
        orthDivide(time, input=null) {
            if (!this.updateFlag) {
                return;
            }
            let dis = [], sum = 0, speed = this.calcSpeed();
            for(let i=0; i<this.routePointList.length-1; i++) {
                let disOne = Number(this.getLength([this.routePointList[i], this.routePointList[i+1]]));
                dis.push(disOne);
                sum += disOne;
            }
            let num1 = Math.ceil(time / (this.deltaTime - this.autoFlyTime)), 
              saveRoutePotList = [];
            if (input !== null) {
                num1 = input;
            }

            let num = sum / num1, pos = this.routePointList[0], idx = 1, count = 0; // 每段的长度
            let [ endPos, nextIdx, flag ] = this.getPointByDistance(pos, idx, num), endPosn = {}, nextIdxn = -1;
            // debugger;
            while(!flag) {
                ++count;
                // 首先调整该架次，可能到机巢较近，航线可以长一点
                let curList = [...this.routePointList.slice(idx - 1, nextIdx), endPos], [ endPos1, nextIdx1, flag1 ] = [0, 0, false];
                let [ asum, vertical ] = this.getAutoFlyLength(curList), 
                    autoTime = vertical / this.verticalSpeed + asum / this.autoFlightSpeed,
                    disOne = Number(this.getLength(curList)),
                    oneTime = disOne / speed + this.turnAroundTime * (nextIdx - idx + 1);

                while((((oneTime + autoTime) / 60) < this.deltaTime) && !flag1) {
                    
                    [ endPos1, nextIdx1, flag1 ] = this.getPointByDistance(endPos, nextIdx, this.minIntervalRoute);
                    // console.log("minIntervalRoute ", endPos1, nextIdx1, flag1);
                    // 重新计算整个架次的往返时间，并在航线时间加上minIntervalRoute的飞行时间
                    let curList = [pos, ...this.routePointList.slice(idx, nextIdx1), endPos1];
                    [ asum, vertical ] = this.getAutoFlyLength(curList), 
                        autoTime = vertical / this.verticalSpeed + asum / this.autoFlightSpeed,
                        disOne = Number(this.getLength(curList));
                    oneTime = disOne / speed + this.turnAroundTime * (nextIdx1 - idx + 1);
                    endPos = endPos1;
                    nextIdx = nextIdx1;
                }
                
                [ endPosn, nextIdxn, flag ] = this.getPointByDistance(endPos, idx, num);

                // 最后一个架次需要记住上一次的位置
                if (!flag) {
                    // 完成一个架次拆分, 起点pos, 终点endpos, 起点索引idx, 终点索引nextIdx - 1
                    saveRoutePotList.push([pos, ...this.routePointList.slice(idx, nextIdx), endPos]);
                    // 寻找下一个架次
                    pos = endPos;
                    idx = nextIdx;
                    endPos = endPosn;
                    nextIdx = nextIdxn;
                }
            }
            let last = saveRoutePotList[saveRoutePotList.length-1],
                lastPos = [last[last.length-1], ...this.routePointList.slice(nextIdx > nextIdxn ? nextIdxn : nextIdx)];
            // 小于600米的架次，合并到前一个架次
            if (Number(this.getLength(lastPos)) < 600) {
                saveRoutePotList[saveRoutePotList.length-1].push(...this.routePointList.slice(nextIdx > nextIdxn ? nextIdxn : nextIdx));
            } else {
                saveRoutePotList.push(lastPos);
            }
            // 最后一个架次需要处理
            this.saveRoutePotList = saveRoutePotList;
            // console.log("saveRoutePotList: ", saveRoutePotList);
        },
        getPointByDistance(pos, nextIdx, dist) {
            /**
             * pos: 开始的坐标点
             * nextIdx: this.routePointList下一个航点索引
             * dist: 截取的长度
             * return: dist距离的点，以及下一个航点索引
             */
            // debugger;
            let list = this.routePointList, i = nextIdx, curDist = Number(this.getLength([pos, list[i]]));
            if (curDist >= dist) {
                let rate = dist / curDist,
                    lng = pos.lng + rate * (list[i].lng - pos.lng),
                    lat = pos.lat + rate * (list[i].lat - pos.lat);
                return [{ lng, lat }, nextIdx];
            }
            while(curDist < dist) {
                ++i;
                if (i === list.length) {
                    return [pos, nextIdx, true];
                }
                curDist += Number(this.getLength([list[i-1], list[i]]));
            }
            let rate = 1 - (curDist - dist) / Number(this.getLength([list[i-1], list[i]])),
                lng = list[i-1].lng + rate * (list[i].lng - list[i-1].lng),
                lat = list[i-1].lat + rate * (list[i].lat - list[i-1].lat);
            return [{ lng, lat }, i];
        },
        calOrthAutoFly(list) {
            if (!list) {
                return;
            }
            let sum = this.getAutoFlyLength(list);
            this.$emit("handle-orth-model", { autoFlightMiles: sum[0] + sum[1] });
        },
        /**
         * 
         * @param {*} list 
         * @returns [sum, [start[2], end[2]]]
         *  0-sum: 机巢到第一个点 和机巢到最后一个点的水平距离 (自动飞行的水平距离)
         *  1， 不使用
         */
        getAutoFlyLength(list) { 
            // list [机巢， 航点,,,机巢]
            if(list.length>2 && !list[0].lng && !list[0].lat ){
                this.altitude = list[1][2];
                this.autoFlyLength = list[1][2];
            }
            let rp = list, nest = window.nestPosition, auto = this.autoFlyLength || 0;
            // let start = [rp[0].lng, rp[0].lat, this.altitude], end = [rp[rp.length - 1].lng, rp[rp.length - 1].lat, this.altitude]; 
            // 对数组形式进行判断
            let start, end;
            if(list[0].lng && list[0].lat){
                start = [rp[0].lng, rp[0].lat, this.altitude], end = [rp[rp.length - 1].lng, rp[rp.length - 1].lat, this.altitude];
            } else{
                // 航点飞行 
                start = [rp[1][0], rp[1][1], this.altitude], end = [rp[rp.length - 2][0], rp[rp.length - 2][1], this.altitude];
            }
            let sum = this.getTwoPointsDistance3D([...nest, ...start.slice(0, 2), nest[2]])[0] + 
              this.getTwoPointsDistance3D([...nest, ...end.slice(0, 2), nest[2]])[0];
            // console.log('getAutoFlyLength:',[sum, auto * 2 + end[2] - start[2]] );
            // console.log("sumAutoMiles:sum",sum);
            return [sum, auto * 2 + end[2] - start[2]];
        },
        // 点击中间点添加
        handleClickOrthPoint(enti) {
            let { preIdx } = enti.idf, list = [ ...this.rect, this.rect[0] ], add = [];
            if (preIdx >= 0) {                
                add = [ (list[preIdx][0]+list[preIdx+1][0])/2, (list[preIdx][1]+list[preIdx+1][1])/2 ];
                this.rect.splice(preIdx+1, 0, add);
                this.saveHistory(false);
                this.refreshPoints();
            }
        },
        // 重置/上一步/下一步
        setOrthAirLine(info) {
            let viewer = this.viewer;
            if (info === "reset") {
                // this.drawColorPlan();
                this.highlight();
                this.orthHistory = [];
                this.curOrthIdx = -1;
                // 清除点
                this.orthEntityObj.potList.forEach(enti=>{
                    viewer.entities.remove(enti);
                });
                viewer.entities.remove(this.orthEntityObj.rectEnti);
                this.orthEntityObj.curAirId && this.removeAirOrth(this.orthEntityObj.curAirId);
                this.removeAirOrth();
                this.saveRoutePotList = null;
                this.rect = [];
                this.initRoute();
            }
            if (info === "fastRect" || info === "fastCircle") {
                this.orthHistory = [];
                this.curOrthIdx = -1;
                this.highlight();
                // 清除点
                this.orthEntityObj.potList.forEach(enti=>{
                    viewer.entities.remove(enti);
                });
                viewer.entities.remove(this.orthEntityObj.rectEnti);
                this.orthEntityObj.curAirId && this.removeAirOrth(this.orthEntityObj.curAirId);
                this.removeAirOrth();
                this.saveRoutePotList = null;
                // 重设参数, 无需重设，上层已经设好
                // this.autoFlyLength = 301;
                // this.routeOverlap = 50;
                // this.sideOverlap = 50;
                // this.altitude = 300;
                // this.direction = 0;
                this.rect = [];
                let num = 4, r = this.drone.deltaTime > 35 ? 3000 : 2000;
                if (info === "fastCircle") {
                    num = 16;
                }
                for (let i=0; i<num; i++) {
                    let angle = (i+1)*2*Math.PI/num + Math.PI/4;
                    if (num === 16) {
                        angle += Math.random() * 0.0001;
                    }
                    this.rect.push([
                        nestPosition[0] + (r*Math.cos( angle ) / (111194.926644*Math.cos(nestPosition[1]*Math.PI/180))), 
                        nestPosition[1] + (r*Math.sin( angle ) / 111194.926644558737)
                    ]);
                }
                this.initRoute();
                // console.log(this.rect);
                this.refreshPoints(true);
                
                setTimeout(() => {
                    this.reCalcRoute();
                    this.viewer.flyTo(this.orthEntityObj.rectEnti, {
                        duration: 0.5,
                        offset: {
                            heading: Cesium.Math.toRadians(0.0),
                            pitch: Cesium.Math.toRadians(-90.0),
                        },
                    })
                }, 100);
            }
            if (info === "previous") {
                if (this.curOrthIdx <= 0) {
                    this.$message.warning("无上一步");
                    return;
                }
                this.curOrthIdx -= 1;
                this.rect = this.deepCopyOrth(this.orthHistory[this.curOrthIdx]);
                this.orthEntityObj.curAirId && this.removeAirOrth(this.orthEntityObj.curAirId);
                this.refreshPoints(true);
                this.reCalcRoute();
            }
            if (info === "next") {
                if (this.orthHistory[this.curOrthIdx + 1] === undefined) {
                    this.$message.warning("无下一步");
                    return;
                }
                this.curOrthIdx += 1;
                this.rect = this.deepCopyOrth(this.orthHistory[this.curOrthIdx]);
                this.orthEntityObj.curAirId && this.removeAirOrth(this.orthEntityObj.curAirId);
                this.refreshPoints(true);
                this.reCalcRoute();
            }
            if (info === "remove") {
                // 删除选中的多边形点
                if (this.highlightIdx < 0) {
                    return;
                }
                let idx = this.highlightIdx;
                if (this.rect.length < 4) {
                    this.$message.warning("不能少于3个点");
                    return;
                }
                this.highlightIdx = -1;
                this.rect.splice(idx, 1);
                this.refreshPoints(true);
                this.reCalcRoute();
            }
        },
        calcSpeed() {
            let speed = (1.0 - this.routeOverlap / 100) * (this.altitude - this.surveyDatumAlt) * this.drone.sensorHeight
                / this.drone.focalLength / MIN_SHOOT_TIME_INTERVAL;
            return speed > 15 ? 15: speed;
        },
        pointInRoute(x, y) { // 点在航线上
            // console.log("pointInRoute(x, y):", x, y);
            let routePointList = this.routePointList, i = 0;
            while(i < routePointList.length - 1) {
                let cur = routePointList[i], next = routePointList[i+1], 
                    delta = Math.abs((x - cur.lng) * (next.lat - cur.lat) - (next.lng - cur.lng) * (y - cur.lat));
                // console.log("delta:", delta);
                if (delta < 0.0000001
                    && (x <= Math.max(cur.lng, next.lng) && x >= Math.min(cur.lng, next.lng) 
                    || y <= Math.max(cur.lat, next.lat) && y >= Math.min(cur.lat, next.lat)) 
                ) {
                    return i;
                }
                i++;
            }
            // 新的架次应该是从xy, i+1, i+2到最后
            return -1;
        },
        // 销毁组件，清除状态
        destroyOrth() {
            let Cesium = this.Cesium,
                viewer = this.viewer;
            if (this.handlerOrth) {
                this.handlerOrth.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
                this.handlerOrth.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOWN);
                this.handlerOrth.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
                this.handlerOrth.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_UP);
                this.handlerOrth = undefined;
            }
            this.orthHistory = [];
            this.curOrthIdx = -1;
            this.rect = [];
            this.updateFlag = false;
            this.saveRoutePotList = null;
            const { rectEnti, potList, curAirId, distLabelList } = this.orthEntityObj; 
            viewer.entities.remove(rectEnti);
            potList.forEach(item=>{
                viewer.entities.remove(item);
            });
            distLabelList.forEach(item=>{
                viewer.entities.remove(item);
            });
            if (curAirId) {
                this.removeAirOrth(curAirId);
            }
        },
        getMutilRoutePoints() {
            let mutilPioints = [], divideInfo = [];
            for (let i=1; i<6; i++) {
                this.planMode = i;
                let info = this.reCalcRoute();
                divideInfo.push(...this.deepCopyOrth(info));
                mutilPioints.push(this.deepCopyOrth(this.saveRoutePotList));
            }
            this.$emit("pointNum", 
                this.routePointList.length, 
                [this.routePointList, mutilPioints], 
                this.deepCopyOrth(this.rect).map(item=>{return {lng: item[0], lat: item[1]}})
            );
            // 将5个方向的所有架次合并，以免总架次信息不一致
            this.$emit("handle-orth-model", { divideInfo });
        },
        deepCopyOrth(target) {
            if (target === null) {
                return target;
            }
            if (typeof target === "object") {
                let copyObj = Array.isArray(target) ? [] : {};
                for(let i in target) {
                    if (target.hasOwnProperty(i)) {
                        copyObj[i] = this.deepCopyOrth(target[i]);
                    }
                }
                return copyObj;
            }
            return target;
        }
    }
}

export default mixin;