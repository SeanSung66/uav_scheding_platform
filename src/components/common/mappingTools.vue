<template>
    <div class="mapping">
        <div
            class="mapping-icon"
            v-bind:title="'绘制工具'"
            v-show="mappingIconShow"
            @click="handleShowList"
        >
            <img src="../../assets/images/mapping-icon/label.png" />
        </div>
        <div
            class="mapping-type-list"
            v-if="showList"
            :class=" { toRight: direction === 'right' }"
            :style=" { top: mappingIconShow ? '-0.6rem' : '-1.4rem' , right:mappingIconShow ? '0.5rem' : '0.27rem'} "
        >
            <div v-for="(item, index) in typeList"
                :key="item.type"
                :class="{ activetype: active === item.type }"
                class="type-item"
                @click="handleClickItem(item)"
            >
                {{ item.name }}
            </div>
            <svg t="1628147291010" v-show="mappingIconShow" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1444" width="200" height="200"><path d="M660.224 512L330.24 183.36a31.936 31.936 0 1 1 44.992-45.248l352.512 350.72 0.64 0.576a31.936 31.936 0 0 1 0 45.184s-0.512 0.32-0.64 0.576l-352.512 350.72a31.936 31.936 0 1 1-44.992-45.248L660.224 512z" p-id="1445" fill="#d4237a"></path></svg>
            <el-switch
                v-model="mappingFunctionOn"
                active-color="#13ce66"
                inactive-color="#a9a9a9"
                @change="changeStatus"
            >
            </el-switch>
        </div>
        <div class="mapping-layer-list"
            v-if="layerListShow"
            v-show="source !== 2"
            :style=" {top: mappingToolPos.top, right:mappingToolPos.right} "
        >
            <div class="title">标绘管理</div>
            <div class="layer-manage-close" @click="handleClose">x</div>
            <div class="layer-content">
              <div v-for="(item, index) in layerList"
                  class="layer"
                  :key = index
              >
                  <img 
                      :src=" require('../../assets/images/mapping-icon/'+ item.type + '-icon.png') " 
                      alt="picture"
                      @click="toggleLayer(item)"
                  />
  <!--                <span> {{ item.name }} </span>-->
                  <input
                      :value="item.name"
                      :disabled="item.editable===false"
                      ref="mappingLayer" 
                      @keyup.enter="inputEnter(item,index)"
                      @blur="editDone(item, index)"
                  >
                  </input>
                  <!-- <el-input 
                    v-model="item.name" 
                    placeholder="" 
                    :disabled="item.editable===false"
                  >
                  </el-input> -->
                  <img
                      class="layer-editor"
                      src="../../assets/images/mapping-icon/editor-icon.png"
                      @click="editLayer(index, item)"
                      
                  />
                  <img
                      class="layer-del"
                      src="../../assets/images/mapping-icon/delete-icon.png"
                      @click="delMappingLayer(index, item)"
                  />
              </div>
            </div>
            
        </div>

    </div>
</template>
<script>
import img from "../../assets/images/mapping-icon/map-point.png";
import { mapState } from 'vuex';
export default {
  name:'mapping-tools',
  data(){
    return{
      typeList: [
        {
          name: "点",
          type: "point"
        },
        {
          name: "线",
          type: "line"
        },
        {
          name: "面",
          type: "area"
        }
      ],
      showList:false,
      mappingFunctionOn:false,
      layerList:[],
      layerListShow:false,
      direction:'',
      active:null,
      pointList:[],
      lineList:[],
      areaList:[],
      source:1,
    }
  },
  computed:{
    ...mapState(['mappingToolPos'])
  },
  watch: {
    notMeasure(val) {
        if (val) {
            if (this.active) {
              this.$message.success("绘制关闭");
            }
            this.clearMapping();
            this.startMapping(false);
            this.lineList=[];
            this.pointList=[];
            this.areaList=[];
            this.layerList=[];
            this.layerListShow = false;
            this.mappingFunctionOn = false;
            this.active = null;
        }
    }
  },
  props:{
    viewerStr: {
      type: String,
      default: "viewer"
    },
    isAirPlan: {
        type: Boolean,
        default: false
    },
    notMeasure: {
      type: Boolean,
      default: false
    },
    isMeasure: {
      type: Boolean,
      default: false
    },
    mappingIconShow:{
      type:Boolean,
      default: true
    },
  },
  mounted(){
    // 初始化请求数据并加载   
    this.mappingStore = {};
    this.mappingList=[];
    this.measureList = {};
    this.showRemove = false;
  },
  methods:{
    handleClose(){
      this.layerListShow=false;
      this.$message.success("绘制关闭");
      // 关闭点云测量
      this.startMapping(false);
      this.lineList=[];
      this.pointList=[];
      this.areaList=[];
      this.layerList=[];
      // 取消类型选中状态
      this.active = null;
      // 开关状态关闭
      this.mappingFunctionOn=false;
      // 
    },
    initLayerList(){
      try {
        let viewer = window[this.viewerStr];
        this.viewer = viewer;
        let that= this;
        this.$get('/mapPlotting/page').then(function (res) {
          res.param.result.records.forEach(item=>{
            let pointList=[];
            item.pointList.forEach(coordListStr => {
              pointList.push(coordListStr.split(",")[0], coordListStr.split(",")[1], 0)
            });
            that.layerList.push({
              name:item.name,
              pointList:item.pointList,
              type:item.type,
              userName:"zykt_show",
              editable:false,
            })

            // let path= this.viewer.entities.add()
          })
        })
        
      } catch (e) {
        console.log("测量工具数据请求错误:", e);
      }
    },
    /**
     * 绘制一个实体后 向后台添加数据
     */
    addLayer(params){
      let {name, type, pointList} = params;
      this.$post('/mapPlotting/save',{
        name:name,
        pointList:pointList,
        type:type,
        source:this.source,
      })
      // .then(function (res) {
      //   if(res.code===20000){
      //     console.log("添加数据成功");
      //   } else{
      //     console.log("添加数据失败");
      //   }
      // })
    },
    handleShowList() {
      this.showList = !this.showList;
    },
    async initGetLayer(){
      await this.$get('/mapPlotting/page')
      .then((res) =>{
        if(res.code===20000){
          this.layerList=[];
          res.param.result.records.forEach(item=>{
            // item {name type[1,2,3] pointList}
            // 加载图层
            if(item.type===1){
              // 添加点
              let point = this.viewer.entities.add({
                point: { //点
                  pixelSize: 0,
                  HeightReference: 1000,
                  disableDepthTestDistance :Number.POSITIVE_INFINITY,
                },
                label: { //文字标签
                  text: item.name ,
                  font: '500 30px Helvetica',
                  scale: 0.5,
                  style: Cesium.LabelStyle.FILL,
                  fillColor: Cesium.Color.WHITE,
                  pixelOffset: new Cesium.Cartesian2(0, -30), //偏移量
                  // showBackground: true,
                  backgroundColor: new Cesium.Color(0.5, 0.6, 1, 1.0),
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                },
                position: new Cesium.Cartesian3.fromDegrees(item.pointList[0], item.pointList[1], item.pointList[2]),
                billboard: {
                  image:img,
                  scale:0.1,
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                },
              })
              this.layerList.push({
                name:item.name,
                type:item.type,
                data:point,
                user:item.user,
                editable:false,
                coord:item.pointList,
              })
              this.mappingList.push(point)
            } else{
              try{
                // 添加点 和 标签
                let firstPoint = this.viewer.entities.add({
                  position: new Cesium.Cartesian3.fromDegrees(item.pointList[0], item.pointList[1], item.pointList[2]),
                  point: {
                    pixelSize: 6,
                    color: Cesium.Color.WHITE,
                    disableDepthTestDistance :Number.POSITIVE_INFINITY,
                  },
                  label: {
                    text:item.name,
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
                // 获取 标签内容
                let text;
                if(item.type===2){
                  text = this.getTwoPointsDistance3D(item.pointList, 2).reduce((prev, cur)=>{return prev + cur}, 0).toFixed(2) + "m";
                }else{
                  let area =this.getAreaString(item.pointList);
                  text = `面积${area}`;
                }
                // 添加距离标签
                let titleLabel = this.viewer.entities.add({
                  position: new Cesium.Cartesian3.fromDegrees(
                      item.pointList[item.pointList.length-3],
                      item.pointList[item.pointList.length-2],
                      item.pointList[item.pointList.length-1],
                  ),
                  label: {
                    text: text,
                    font: '10px sans-serif',
                    fillColor: Cesium.Color.WHITE,
                    showBackground: true,
                    backgroundColor: Cesium.Color(0.165, 0.165, 0.165, 0.4),
                    verticalOrigin: Cesium.VerticalOrigin.top,
                    pixelOffset: new Cesium.Cartesian2(0, -20),
                    scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
                    disableDepthTestDistance: Number.POSITIVE_INFINITY
                  }
                });
                // 添加线或面
                // debugger
                let path = this.viewer.entities.add({
                  polyline: {
                    id:this.layerList.length+1,
                    positions: new Cesium.CallbackProperty(() => {
                      let pointList = item.pointList;
                      if (item.type === 3) {
                        pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
                      }
                      return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
                    }, false),
                    // position:corList, 
                    width: 1.5,
                    material: Cesium.Color.fromBytes(58,201,50,255),
                    clampToGround :true,
                    disableDepthTestDistance: Number.POSITIVE_INFINITY,

                  },
                });
                if(item.type===3){
                  // 添加线
                  path.polygon = new Cesium.PolygonGraphics({
                    hierarchy: new Cesium.CallbackProperty(()=> {
                      let pointList = item.pointList;
                      // pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
                      return new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList));
                    }, false),
                    fill: true,
                    material: Cesium.Color.fromBytes(58,201,50,50) 
                  });
                }
                let data={};
                // 添加到图层列表
                if(item.type===2){
                  data={line:path,pointList:[firstPoint], title:titleLabel};
                } else {
                  data={area:path, pointList:[firstPoint], title:titleLabel};
                }
                this.layerList.push({
                  name:item.name,
                  type:item.type,
                  data:data,
                  user:item.user,
                  editable:false,
                  coord:item.pointList,
                })
                this.mappingList.push(path)
                this.mappingList.push(firstPoint)
                this.mappingList.push(titleLabel)
              }catch(e){
                console.log(e);
              }

            } 
            // console.log("图层添加成功")
          })
        // console.log("初始化图层添加完成")
        // console.log(this.layerList);
        }
      })
      .catch(e=>{console.log(e);})
    },
    async changeStatus(){
      // 开关状态管理
      if(!this.layerListShow){
        this.initLayerList();
        this.layerListShow=true;
        !this.notMeasure && this.$message.success("绘制开启");
        // 请求后台图层数据
        this.initGetLayer();
      } else{
        this.layerListShow=false;
        !this.notMeasure && this.$message.success("绘制关闭");
        // 关闭点云测量
        this.startMapping(false);
        // 关闭绘制之后 继续进行航线编辑
        if(this.isAirPlan){
          this.$emit('continueAirPlan', true);
        }
        this.lineList=[];
        this.pointList=[];
        this.areaList=[];
        this.layerList=[];
        // 取消类型选中状态
        this.active = null;
        this.mappingFunctionOn = false;
        
        // let idList=[];
        // // 请求后台所有的数据获取 所有图层的id
        // await this.$get('/mapPlotting/page')
        //   .then(function (res) {
        //     if(res.code===20000){
        //       // console.log("1：首先获取所有图层的id");
        //       res.param.result.records.forEach(item=>{
        //         idList.push(item.id)
        //       })
        //     }
        //   })
        //   .catch(e=>{console.log(e);})
        // // 根据id list 删除后台 所有的数据
        // this.$post('/mapPlotting/delete',idList)
        //   .then(function (params) {
        //     if(params.code===20000){
        //       // console.log("2：后台数据删除成功");
        //     }
        //   })
        //   .catch(e=>{console.log(e);})
      }
      this.$emit('mappingState', this.mappingFunctionOn);
    },
    handleClickItem(item) {
      // 改变类型时，首先停止正在进行的编辑
      if(this.mappingStore.coordList && this.mappingStore.coordList.length){
          this.stopMapping();
      }
      // 选中任何类型时都会触发：1、停止航线编辑 2、开始绘制的编辑
      // 停止航线编辑
      if(this.isAirPlan){
        this.$emit('continueAirPlan', false);
      }      
      // 第一次选择绘制类型
      if (this.active === null) {
        if(this.startMapping(true, false)) {
          // 停止航线编辑
          this.active = item.type;
          this.mappingFunctionOn=true;
          this.layerListShow=true;
          this.initGetLayer();
        }
      } else if(this.active ===item.type){
        // 停止正在绘制的类型
        this.active = null;
        // 停止绘制 (不清除已有绘制)
        this.stopMapping();
        // 继续航点编辑
        if(this.isAirPlan){
          this.$emit('continueAirPlan', true);
        }
      } else {
        this.mappingFunctionOn=true;
        this.layerListShow=true;
        // this.clearCurentMeasure();
        this.active = item.type;
        this.mappingStore ={};
      }
      this.$emit('mappingState', this.active !== null);
    },
    /**
    点击编辑时:
    1、对应的输入框编辑状态改变
    2、将对应图层的名字改为输入值
    @author : sjx
    @date : 20210819
     */
    editLayer(idx, item){
      try {
        // 改为可编辑状态
        item.editable = true;
      } catch (e) {
        console.log(e);
      }
    },
    inputEnter(item, idx){
      // 直接失去焦点
      this.$refs.mappingLayer[idx].blur();
      // 触发编辑完成事件
      // this.editDone(item, idx)
    },
    /**
    编辑完成函数，编辑是回车或者失去焦点触发
    1、失去焦点
     */
    async editDone(item, idx){
      // 根据输入值修改layerList中的数据
      let inputValue = this.$refs.mappingLayer[idx].value;
      this.layerList[idx].name = inputValue;
      // 修改实体的名字
      if(item.type===1){
        // 获取点并修改点的标签名字等于inputValue
        let curPoint = item.data;
        curPoint.label.text = `${inputValue}`;
      } else{
        // 获取标题并修改名字
        let title = item.data.title;
        title.label.text = `${inputValue}`
      } 
      
      // 修改后台的名字：
      // 获取ID
      let modifyID;
      await this.$get('/mapPlotting/page').then(function (params) {
        if(params.code===20000){
          params.param.result.records.forEach(record=>{
            // if(Number(record.pointList[0])===item.coord[0] && Number(record.pointList[1])===item.coord[1]){
            if(record.pointList[0]===item.coord[0] && record.pointList[1]===item.coord[1]){
              modifyID = record.id;
            }
          })
        }
      })
      await this.$post('/mapPlotting/update',{
        name:inputValue,
        pointList:item.coord,
        type:item.type,
        id:modifyID,
      })
      // .then(function (res) {
      //   if(res.code===20000){
      //     console.log("修改图层名称成功");
      //   }
      // })
      // 修改完成，关闭编辑状态
      item.editable = false;
    },
    toggleLayer(item){
      let coord = item.coord;
      this.viewer.camera.flyTo({
        destination : Cesium.Cartesian3.fromDegrees(coord[0],coord[1], 15000),
      })
    },
    /**
     * 点击删除按钮触发，删除一项数据 delete
     */
    async delMappingLayer(idx, item){
      try {
        // console.log(item);3
        // 从图层列表中删除
        this.layerList.splice(idx,1);
        // 删除实体
        if(item.type===1){
          this.viewer.entities.remove(item.data);
          // this.pointList = this.pointList.filter((point)=>point!==item.data)
        } else if(item.type===2){
          if(item.data){
            this.viewer.entities.remove(item.data.line)
            this.viewer.entities.remove(item.data.title)
            // this.lineList = this.lineList.filter((line)=>line!==item.data.line);
            if(item.data.pointList && item.data.pointList.length){
              item.data.pointList.forEach(point=>{
                this.viewer.entities.remove(point)
              })
            }
          }
        }else {
          try{
            this.viewer.entities.remove(item.data.area)
            this.viewer.entities.remove(item.data.title)
            this.viewer.entities.remove(item.data.label)
            item.data.pointList.forEach(point=>{
              this.viewer.entities.remove(point)
            })
          }catch(e){
            console.log(e);
          }
        }

        // 删除单条后台数据
        let delID;
        await this.$get('/mapPlotting/page').then(function (params) {
          if(params.code===20000){
            params.param.result.records.forEach(record=>{
              if(record.name===item.name){
                delID = record.id;
              }
            })
          }
        })
        this.$post('/mapPlotting/delete',
        [delID]
        )
        .then(function (res) {
          if(res.code===20000){
            // console.log("删除数据成功");
          } else{
            // console.log("删除数据失败");
          }
        }).catch((e)=>{console.log(e);})
      } catch (error) {
        console.log(error);
      }
      
    },

    /**绘制开始 */
    startMapping(flag, clear=true) {
      if (this.notMeasure && !flag && !this.isAirPlan) {
        this.$message.warning("其他鼠标事件占用，标记开启失败");
        this.clearMapping();
        this.$emit("mappingState", false);
        return;
      }
      if (this.isMeasure) {
        console.log("-----------正在测量，应该关闭");
        this.$parent.$refs.measureTools.pointcloudMeasure(false);
      }
      // if (!flag) {
      //   this.clearMapping();
      //   return;
      // }
      let viewer = window[this.viewerStr];
      if (!viewer) {
        console.log("无效的viewer！");
        return;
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
          this.$message.success("绘制已关闭");
        }
        handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
        handler.removeInputAction(Cesium.ScreenSpaceEventType.RIGHT_CLICK);
        handler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
        this.clearMapping();
        return;
      }
      // 开始
      this.$message.success("开始绘制");
      this.$emit("mappingState", true);

      // 监听左键鼠标点击
      handler.setInputAction((movement) => {
        // 在航点编辑模式，不测量
        if (this.notMeasure && !this.isAirPlan) {
          return;
        }
        let feature = scene.pick(movement.position);
        if (!Cesium.defined(feature)) {
          // console.log("no point picked");
          // return;
        }
        // 点击的是移除按钮,或者其他entity
        if (feature && feature.id) {
          if (feature.id.type === "pcMeasureRemove") {
            this.clearMapping(feature.id.idf);
            return;
          }
        }
        if (!this.mappingStore.removeIcon) {
          this.handleClickMappingPoint(movement); // .content._pickId.key
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // 监听右键鼠标点击
      handler.setInputAction(() => {
        if (this.notMeasure && !this.isAirPlan) {
          return;
        }
        //
        this.stopMapping();
      }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

      // 监听鼠标移动
      handler.setInputAction((movement) => {
        if (this.notMeasure && !this.isAirPlan) {
          return;
        }
        let lng = null, lat = null, height = null;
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
          let tempRay = new Cesium.Ray(), tempPos = new Cesium.Cartesian3(),
              ray = scene.camera.getPickRay(movement.endPosition, tempRay),
              cartesian2 = scene.globe.pick(ray, scene, tempPos);

          if (Cesium.defined(cartesian2)) {
            let cartographic2 = Cesium.Cartographic.fromCartesian(cartesian2);
            lng = Cesium.Math.toDegrees(cartographic2.longitude);
            lat = Cesium.Math.toDegrees(cartographic2.latitude);
            height = cartographic2.height;
          }
        }
        this.mousePos = { lng, lat, height };
        
        if (this.mappingStore.coordList && this.mappingStore.coordList.length) {
          let len = this.mappingStore.coordList.length;
          if (this.active !== "point") {
            this.mappingStore.coordList[len-3] = lng;
            this.mappingStore.coordList[len-2] = lat;
          }
          this.mappingStore.coordList[len-1] = height;
        }
        // console.log(this.mappingStore);
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
      return true;
    },
    // 鼠标左键点击 触发， 处理点击点
    handleClickMappingPoint(movement) {
      if(this.active===null){
        return
      }
      const scene = this.viewer.scene;
      if (!this.mappingStore.id) {
        this.mappingStore = {
          id: new Date().getTime(),
          pointList: [],
          // labelList: [],
          coordList: [],
          pathList: [], // path包含label
          totalLength: 0,
          isRemove: false,
        }
        this.measureList[this.mappingStore.id] = this.mappingStore;
      }
      // 获取当前鼠标点的坐标
      let { lng, lat, height } = this.mousePos;
      if (this.active === "point") {
        // 添加点
        let point = this.viewer.entities.add({
          point: { //点
            pixelSize: 0,
            HeightReference: 1000,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          label: { //文字标签
            text: "标记点" + (this.pointList.length+1) ,
            font: '500 30px Helvetica',
            scale: 0.5,
            style: Cesium.LabelStyle.FILL,
            fillColor: Cesium.Color.WHITE,
            pixelOffset: new Cesium.Cartesian2(0, -30), //偏移量
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // showBackground: true,
            backgroundColor: new Cesium.Color(0.5, 0.6, 1, 1.0)
          },
          position: new Cesium.Cartesian3.fromDegrees(lng, lat, height),
          billboard: {
            image:img,
            scale:0.1,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        // 记录到pointList中用于管理
        this.pointList.push(point);

        // 添加到layerList,用于图层管理
        this.layerList.push({
          name:"标记点" + (this.pointList.length),
          type:1,
          data:point,
          user:"sjx",
          editable:false,
          coord:[lng, lat, height],
        })
        // 添加到后台数据
        this.addLayer({
          name:"标记点" + (this.pointList.length),
          type:1,
          pointList:[lng, lat, height],
        });
        //
        this.mappingStore.pointList.push(point);
        this.mappingStore.coordList.push(lng, lat, height);
        this.mappingList.push(point)
      }
      else {
        let text = null;
        // 获取距离
        if (this.active === "line" && this.mappingStore.coordList.length > 4) {
          text = this.getTwoPointsDistance3D(this.mappingStore.coordList, 2)
              .reduce((prev, cur)=>{return prev + cur}, 0).toFixed(2) + "m";
        }
        // 添加绘制线的点
        let point = this.viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(lng, lat, height),
          point: {
            pixelSize: 6,
            color: Cesium.Color.WHITE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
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
        this.mappingList.push(point)
        this.mappingStore.pointList.push(point);
        this.mappingStore.coordList.push(lng, lat, height); 
        if (!this.mappingStore.pathList.length) {
          // 第一次添加polygon或polyline
          this.mappingStore.coordList.push(lng, lat, height);
          // 绘制线
          this.addPolFirst();
        } else {
          if (this.active === "point") {
            this.stopMapping();
          }
        }
      }
    },
    addPolFirst() {
      let id = this.mappingStore.id;
      if(this.active==="point"){
        return;
      }
      // 临时线
      if(this.active==="line"){
        let path = this.viewer.entities.add({
          polyline: {
            id:this.lineList.length+1,
            positions: new Cesium.CallbackProperty(() => {
              let pointList = this.getLineCoordsById(id);
              // pointList = pointList.slice(0, pointList.length-3);
              if (this.active === "area") {
                pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
              }
              return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
            }, false),
            width: 1.5,
            material: Cesium.Color.fromRgba(0xffffc11c),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            clampToGround:true,
          },
        });
        this.mappingStore.pathList.push(path);
      }
      if(this.active==="area"){
        let pointList = this.getLineCoordsById(id);
        let path = this.viewer.entities.add({
          polyline: {
            id:this.areaList.length+1,
            positions: new Cesium.CallbackProperty(() => {
              let pointList = this.getLineCoordsById(id);
              pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
              return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
            }, false),
            // position:corList, 
            width: 1.5,
            material: Cesium.Color.fromBytes(58,201,50,255),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            clampToGround:true,
          },
        });
        path.polygon = new Cesium.PolygonGraphics({
          hierarchy: new Cesium.CallbackProperty(()=> {
            let pointList = this.getLineCoordsById(id);
            return new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList));
          }, false),
          fill: true,
          material: Cesium.Color.fromBytes(58,201,50,50) 
        });
        this.mappingStore.pathList.push(path);
        // 添加到 areaList中用于管理
        this.areaList.push(path);
        // 添加到删除列表
        this.mappingList.push(path);
        // 将数据添加到layerList中，
        this.layerList.push({
          name:"区域" + this.areaList.length,
          type:3,
          data:{area:path, pointList:this.mappingStore.pointList},
          user:"sjx",
          editable:false,
          coord:this.getLineCoordsById(id),
        })
      }                                                                                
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
    async stopMapping() {
      let idx;
      if(this.source===1){
        await this.$get('/mapPlotting/page').then(function (params) {
          if(params.code===20000){
            idx = params.param.result.records.length;
          }
        })
      } else {
        await this.$get('/mapPlotting/page?source=2').then(function (params) {
          if(params.code===20000){
            idx = params.param.result.records.length;
          }
        })
      }
      if(this.active==="line"){
        let text = this.getTwoPointsDistance3D(this.mappingStore.coordList, 2).reduce((prev, cur)=>{return prev + cur}, 0).toFixed(2) + "m";
        this.mappingStore.pointList[this.mappingStore.pointList.length-1].label.text = `总长${text}`;
        // 删除临时线
        this.viewer.entities.remove(this.mappingStore.pathList[this.mappingStore.pathList.length-1]);
        // 添加绘制成功的线
        let id = this.mappingStore.id;
        let line = this.viewer.entities.add({
          polyline: {
            id:this.lineList.length +1, 
            positions: new Cesium.CallbackProperty(() => {
              let pointList = this.getLineCoordsById(id);
              pointList = pointList.slice(0, pointList.length-3);
              return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
            }, false),
            width: 1.5,
            material:Cesium.Color.fromBytes(58,201,50,255),
            // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // clampToGround: this.active === "area" ? true : false
            clampToGround:true
          },
        });
        let titleLabel = this.viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(
              this.mappingStore.coordList[0],
              this.mappingStore.coordList[1],
              this.mappingStore.coordList[2]
          ),
          label: {
            text: "线段"+ (this.lineList.length+1),
            font: '10px sans-serif',
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            backgroundColor: Cesium.Color(0.165, 0.165, 0.165, 0.4),
            verticalOrigin: Cesium.VerticalOrigin.top,
            pixelOffset: new Cesium.Cartesian2(0, -20),
            scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          }
        });
        // 储存在lineList中用于管理
        this.lineList.push(line);
        // 存储到所有的实体数组中用于删除
        this.mappingList.push(line);
        this.mappingStore.pointList.forEach(point=>{
          this.mappingList.push(point)
        })
        this.mappingList.push(titleLabel);
        // 将线的数据添加到layerList中
        this.layerList.push({
          name:"线段" + this.lineList.length,
          type:2,
          data:{line:line,pointList:this.mappingStore.pointList, title:titleLabel},
          user:"sjx",
          editable:false,
          coord:this.getLineCoordsById(id),
        })
        this.addLayer({
          name:"线段" + this.lineList.length,
          type:2,
          pointList:this.getLineCoordsById(id),
        });
        this.mappingStore={};
        return;
      }
      if(this.active==="area"){
        if(this.mappingStore.pointList.length>=3){
          this.mappingStore.coordList.pop();
          this.mappingStore.coordList.pop();
          this.mappingStore.coordList.pop();
          let text =this.getAreaString(this.mappingStore.coordList);
          let len = this.mappingStore.coordList.length;
          let areaLabel = this.viewer.entities.add({
            position: new Cesium.Cartesian3.fromDegrees(
                this.mappingStore.coordList[len-3],
                this.mappingStore.coordList[len-2],
                this.mappingStore.coordList[len-1]
            ),
            label: {
              text: "面积",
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
          let titleLabel = this.viewer.entities.add({
            position: new Cesium.Cartesian3.fromDegrees(
                this.mappingStore.coordList[0],
                this.mappingStore.coordList[1],
                this.mappingStore.coordList[2]
            ),
            label: {
              text: this.source ===1 ? "区域"+ idx : "范围"+ idx,
              font: '10px sans-serif',
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color(0.165, 0.165, 0.165, 0.4),
              verticalOrigin: Cesium.VerticalOrigin.top,
              pixelOffset: new Cesium.Cartesian2(0, -20),
              scaleByDistance : new Cesium.NearFarScalar(50000, 1, 50001, 0),
              disableDepthTestDistance: Number.POSITIVE_INFINITY
            }
          });
          areaLabel.label.text = `面积${text}`;       
          this.addLayer({
            name: this.source===1 ? "区域"+idx : "范围" + idx,
            type:3,
            pointList:this.mappingStore.coordList,
          });
          this.mappingList.push(titleLabel);
          this.mappingList.push(areaLabel);
          this.layerList.forEach(item=>{
            if(item.name === "区域"+ this.areaList.length){
              item.data.title = titleLabel;
              item.data.label = areaLabel;
            }
          })
          this.mappingStore = {};
          return
        } else {
          this.$message.error("绘制面至少需要三个点")
        }
      }
    },
    clearMapping(id) {
      if (id) {
        // const mappingStore = this.measureList.filter(item => item.id === id)[0];
        const mappingStore = this.measureList[id];
        if (mappingStore) {
          mappingStore.pointList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          mappingStore.pathList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          if (mappingStore.removeIcon) {
            this.viewer.entities.remove(mappingStore.removeIcon);
          }
          mappingStore.isRemove = true;
        }
      } else {
        // console.log("删除绘制的所有图层")
        this.mappingList.forEach(item=>{
          this.viewer.entities.remove(item)
        })
        this.mappingList = [];
        // Object.keys(this.measureList).forEach(key=>{
        //   let mappingStore = this.measureList[key];
        //   mappingStore.pointList.forEach(point=>{
        //     this.viewer.entities.remove(point);
        //   });
        //   mappingStore.pathList.forEach(point=>{
        //     this.viewer.entities.remove(point);
        //   });
        //   if (mappingStore.removeIcon) {
        //     this.viewer.entities.remove(mappingStore.removeIcon);
        //   }
        // });
        // this.measureList = {};
        this.clearCurentMeasure();
        // // this.$emit("toggleRemoveBtn", false);
        // this.showRemove = false;
      }
      // this.showList = false;
    },
    clearCurentMeasure() {
      if(this.mappingStore.id) {
        let id = this.mappingStore.id;
        this.mappingStore.pointList.forEach(point=>{
          this.viewer.entities.remove(point);
        });
        this.mappingStore.pathList.forEach(point=>{
          this.viewer.entities.remove(point);
        });
        if (this.mappingStore.removeIcon) {
          this.viewer.entities.remove(this.mappingStore.removeIcon);
        }
        this.mappingStore = {};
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
    /**点云测量结束 */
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

  },

}
</script>
<style scoped lang="scss">
  .mapping{
    position: relative;
    // margin-top: 0.16rem;
    .mapping-icon{
      display: flex;
      justify-content: center;
      // align-content: center;
      width: .385rem;
      height: .385rem;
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
    .mapping-type-list {
      position: absolute;
      width: .6rem;
      max-height: 1.5rem;
      right: 0.5rem;
       //top: -1.1rem;
      top:-0.6rem;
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

      .activetype {
        @include fontColor("mainColor");
      }
    }
    svg {
      position: absolute;
      width:0.18rem;
      height:.18rem;
      top:0.7rem;
      left:0.55rem;
      //margin-bottom: 0.1rem;
      path {
        fill:rgba(17, 255, 241, 1);
      }
    }
    .el-switch{
      margin-top: 0.1rem;
      left: 0.05rem;
      //width: 1rem;
    }
    .mapping-layer-list{
      width: 2.5rem;
      height: 2rem;
      position: fixed;
      color: white;
      top: 1rem;
      right: 0.3rem;
      background: rgba(0,0,0,0.6);
      .title{
        font-size: 13.5px;
        left: 0.02rem;
        margin: 0.02rem 0 0.1rem 0.16rem;
      }
      .layer-manage-close{
        position: absolute;
        right: 0.15rem;
        top: 0.04rem;
        font-size: 13px;
      }
      .layer-content{
        overflow-y:scroll;
        width: 2.5rem;
        height: 1.4rem;
        border:none;
        .layer{
        padding-left: 0.16rem;
        height: .3rem;
        font-size: 13px;
        input {
          width: 1.46rem;
          height: 0.3rem;
          background-color:transparent;
          vertical-align: middle;
          display: inline-block;
          padding-left: 0.1rem;
          border:none;
          color:rgba(255,255,255,1); // 只能控制光标颜色？
          -webkit-text-fill-color:rgba(255,255,255,1); 
        }

        img {
          //margin: 0.02rem 0.01rem 0 0.02rem;
          width: 0.18rem;
          heigth:.18rem;
          color:white;
          vertical-align: middle;
          //line-height: 0.2rem;
        }
        .layer-del{
          margin-left: 0.1rem;
        }
      }
      }
      
    }
    /deep/.el-input {
      padding-left: 0.1rem;
      display: inline-block;
      vertical-align: middle;
      width: 1.5rem;
      height: 0.4rem;
      input {
        color: white;
        border: none;
      }

    }
  }
</style>
