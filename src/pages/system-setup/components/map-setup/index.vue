<template>
  <div class="container-main" >
    <List
      :title="'单位列表'"
      :data="listData"
      @click="handleClick"
    />
    <div class="setup-container" v-show="functionType=='all' ">
      <!-- <span class="title">设置屏幕空间误差</span>
      <el-input v-model="spaceError"></el-input> -->
      <!-- <span class="title">设置底图类型</span>
      <div class="btn">
        <el-radio v-model="radio" label="1" @change="changRadio">使用公网底图</el-radio>
        <el-radio v-model="radio" label="2" @change="changRadio">使用内网底图</el-radio>
      </div> -->

      <!-- <div class="feidu-setup" v-if="haveFeiduSet">
        <span class="title">设置飞渡服务地址</span>
        <el-input v-model="serviceIp"></el-input>
        <span class="title">设置飞渡Signalling端口</span>
        <el-input v-model="signallingPort"></el-input>
        <span class="title">设置飞渡API端口</span>
        <el-input v-model="apiPort"></el-input>
      </div> -->
      <div class="typeItem">
        <!-- 如果是单层 -->
        <div>
          <div class="permissionTypes">
            <div class="white"></div>
            <div class="type">地图配置</div>
            <!-- 添加一个底图管理的图标 -->
            <div 
              class="map-manage" 
              @click="switchFunctionType"
              >
              <img src="../common/images/blue/map-configure.svg"></img>
              <span>管理</span>
            </div>
          </div>
          <!-- <el-checkbox-group v-model="checkedList">
            <el-checkbox v-for="(map,i) in mapConfigData" 
              :label="map.name" 
              :key="i" 
              @change="changeChecekedStatus(map)"
            >
              {{map.name}}
            </el-checkbox>
          </el-checkbox-group> -->
          <el-radio-group v-model="MapChecked" @change=changeChecekedStatus>
            <el-radio 
              v-for="(map,i) in mapConfigData"
              :label="map.name"
              :key="i"
            >
            {{map.name}}
            </el-radio>
 
          </el-radio-group>
        </div>
      </div>
      <el-button @click="handleSave">保存</el-button>

    </div>
    <MapManage  
      ref="mapManageCompn"
      v-show="functionType=='map' "
      @close-map-manage="closeMapManage"
      :mapConfigData="mapConfigData"
      :MapChecked="MapChecked"
      @add-new-map="addNewMap"
      @del-map-one="delMapOne"
      @del-map-all="delMapAll"
      >
    </MapManage>
  </div>
</template>

<script>
  import List from '../common/list.vue'
  import MapManage from "./map-manage";
  import { mapState, mapMutations } from "vuex";
export default {
  data() {
    return {
      spaceError: null,
      haveFeiduSet: true,
      mapParamId: null,
      serviceIp: null,
      signallingPort: null,
      apiPort: null,
      listData: [],//单位列表
      unitId: null,
      mapConfigData:[
        // {
        //   name: "天地图",
        //   url: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
        //   maximumLevel: 17,
        //   editable:true,
        //   checked:true,
        //   defaultChecked:1,
        //   NoManage:1,
        // },
        // {
        //   name: "openStreet地图",
        //   url: "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
        //   maximumLevel: 17,
        //   editable:true,
        //   checked:false,
        //   defaultChecked:0,
        //   NoManage:1,
        // },
        // {
        //   name: "夜间地图",
        //   url: "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
        //   maximumLevel: 17,
        //   editable:true,
        //   checked:false,
        //   defaultChecked:0,
        //   NoManage:1,
        // }
      ],
      checkedList:[],
      functionType:"all",
      MapChecked:'',
    }
  },
  components: {
    List,
    MapManage,
  },
  mounted() {
    // 初始化地图选项
    // this.$nextTick(() => {
    //   this.initMapOptions();
    // })
    this.$get('/mapManage/listAll')
    .then( (params) =>{
      this.mapConfigData=params.param.result;
      params.param.result.forEach(item=>{
        if(item.checked){
          this.MapChecked=item.name;
        }
      })
    })
    .catch(e=>{console.log(e);})

    this.getUnit();
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    let btn = btnshow.filter(item => {
      return item.name == '飞渡服务'
    })
    if (btn[0].active) {
      this.haveFeiduSet = true
    }
  },
  update(){
    
  },
  watch:{
    /**
     * 观测到选中的地图发生变化时，修改vuex 中的全局变量
     */
    checkedList(to, from){
      // 配置页地图选择变化
      let that=this;
      this.$get('/mapManage/listAll')
      .then(function (params) {
        console.log(params);
        params.param.result.forEach(item=>{
          if(to.indexOf(item.name)!==-1){
            that.$post('/mapManage/update',{
              id:item.id,
              checked:1,
            })
          }else{
            that.$post('/mapManage/update',{
              id:item.id,
              checked:0,
            })
          }
        })
      })
      .catch(e=>{console.log("配置页地图选择变化:", e);})

      if(to.length>=from.length){
        this.$message.success("地图配置成功")
      } else {
        this.$message.success("取消地图配置成功")
      }
      // let mapConfigList=this.mapConfigData.filter((item)=>to.indexOf(item.name)!==-1);
      // this.setMapConfig(mapConfigList)
    }
  },
  methods: {
    ...mapMutations([
      "setMapConfig",
      ]
    ),
    initMapOptions(){
      
    },
    addNewMap(params){
      // 本地数据增加
      let {name, url, editable, maximumLevel, checked} = params;
      this.mapConfigData.push({
        name:name,
        url:url,
        editable:editable,
        maximumLevel: maximumLevel,
      });
      if(checked){
        this.checkedList.push(name);
      }
      // 后端添加
      this.addMapLayerToBack(params);

    },
    addMapLayerToBack(params){
      let that =this;
      let {name, url, maximumLevel} = params;
      try {
        this.$post('/mapManage/save',{
          name:name,
          url:url,
          checked:0,
          maximumLevel:17,
        })
        .then(function (params) {
          if(params.code=20000){
            // console.log("添加数据成功");
          }
        })
        .catch(e=>{console.log("添加数据失败:",e);})
      } catch (e) {
        console.log(e);
      }
    },
    async updateMapLayer(params){
      let {id, checked} = params;
      try {
        await this.$post('/mapManage/update',{
          id:id,
          checked:checked,
          // maximumLevel:17,
        })
        .then(function (params) {
          if(params.code=20000){
            // console.log("修改数据成功");
          }
        })
        .catch(e=>{console.log("修改数据失败:",e);})

        this.$get('/mapManage/listAll')
        .then(function (params) {

        })
      } catch (e) {
        console.log(e);
      }
    },
    changeChecekedStatus(){
      // console.log(this.MapChecked);
      // 修改后台数据选中状态
      let that=this;
      this.$get("/mapManage/listAll").then(function (params) {
        params.param.result.forEach(element => {
          if(element.checked){
            that.$post("/mapManage/update", {
              id:element.id,
              checked:0,
            })
          }
          if(element.name===that.MapChecked){
            that.$post("/mapManage/update", {
              id:element.id,
              checked:1,
            })
          }
        });
      });
      this.$message.success("地图配置成功");
    },
    async delMapOne(value){
      let that = this;
      let ids=[];
      // 获取删除的数据的id
      await this.$get('/mapManage/listAll')
        .then(function (params) {
          params.param.result.forEach(item=>{
            if(item.name===value.name){
              ids.push(item.id)
            }
          })
        })
      // 删除后台数据
      this.$post('/mapManage/delete',ids)
      .then((params)=>{
        if(params.code=20000){
          // console.log("删除数据成功")
        }
      })
      .catch(e=>{console.log(e);})
      this.mapConfigData = this.mapConfigData.filter((item)=>item.name!==value.name)
    },
    async delMapAll(moreDelItem){
      let that = this
      // 获取删除的数据的id
      let delItemName = [];
      moreDelItem.forEach(item=>{
        delItemName.push(item.name);
      })
      let  ids = [];
      await this.$get('/mapManage/listAll')
        .then(function (params) {
          params.param.result.forEach(item=>{
            if(delItemName.indexOf(item.name)!==-1){
              ids.push(item.id)
            }
          })
        })
      // 删除后台数据
      this.$post('/mapManage/delete',ids)
      .then((params)=>{
        if(params.code=20000){
          console.log("删除数据成功")
        }
      })
      .catch(e=>{console.log(e);})
      this.mapConfigData = this.mapConfigData.filter((item)=>moreDelItem.indexOf(item)===-1)
    },
    closeMapManage(){
      this.functionType="all";
    },
    switchFunctionType() {
      if(this.functionType==="all"){
        this.functionType="map"
      } else {
        this.functionType="all"
      }
    },
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
            pageSize: 999,
            pageNo: 1
          }).then(res => {
        if (res.code == 20000) {
          let unitList = res.param.sysUnitEntityIPage.records;
          unitList.forEach(item => {
            this.listData.push({
              id: item.id,
              name: item.name,
            })
          });
          this.unitId = this.listData[0].id;
          this.getMapParams();
        }
      })
    },
    // 点击单位
    handleClick(id) {
      this.unitId = id;
      this.getMapParams();
    },
    handleSave() {
      this.saveMapParams();
    },
    // 保存地图参数
    saveMapParams() {
      let data = {
        unitId: this.unitId,
        id: this.mapParamId,
        systemSpaceError: this.spaceError,
        feiDuServerUrl: this.serviceIp,
        feiDuSignallingPort: this.signallingPort,
        feiDuApiPort: this.apiPort,
      }
      this.$post('/mapParam/saveMapParam', data).then(res => {
        if (res.code == 20000) {
          this.$message.success('保存成功', 2000)
          localStorage.setItem("spaceError", this.spaceError);
        } else {
          this.$message.error(res.msg, 2000)
        }
        this.getMapParams();
      })
    },
    // 获取地图参数
    getMapParams() {
      this.$get(`/mapParam/getMapParam?unitId=${this.unitId}`).then(res => {
        if (res.code == 20000 && res.param.mapParam) {
          const { id, systemSpaceError, feiDuServerUrl, feiDuSignallingPort, feiDuApiPort } = res.param.mapParam;
          this.mapParamId = id || null;
          this.spaceError = systemSpaceError || null;
          this.serviceIp = feiDuServerUrl || null;
          this.signallingPort = feiDuSignallingPort || null;
          this.apiPort = feiDuApiPort || null;
        } else {
          this.mapParamId = null;
          this.spaceError = null;
          this.serviceIp = null;
          this.signallingPort = null;
          this.apiPort = null;
        }
      })
    },
    changRadio() {
      // console.log(this.radio);
      // 发请求修改radio
    }
  },
}
</script>

<style lang="scss" scoped>
.container-main {
  display: flex;
  .setup-container {
    width: 100%;
    height: 100%;
    padding: 0.16rem;
    display: flex;
    flex-direction: column;
    .title {
      font-size: .16rem;
      color: #fff;
      margin-bottom: 0.16rem;
    }
    /deep/.el-input {
      width: 2.4rem;
      margin-bottom: 0.16rem;
    }
    /deep/.el-button {
      width: 1rem;
      margin-top: 0.16rem;
      margin-bottom: 0.16rem;
    }
    .btn {
      display: flex;
    }
    /deep/ {
      .el-radio__label{
        color:white;
      }
      .el-radio__input.is-checked + .el-radio__label {
        @include fontColor("mainColor");
        
      }
      .el-radio__input.is-checked .el-radio__inner {
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
    }
    .feidu-setup {
      display: flex;
      flex-direction: column;
    }
    .typeItem{
      margin-bottom: .32rem;
    }
    .permissionTypes{
      display: flex;
      align-items: center;
      margin-bottom: .17rem;
      margin-top:0.2rem;
      .white{
        width: .04rem;
        height: .2rem;
        background-color: #fff;
        margin-right: .16rem;
      }
      .type{
        font-size: .18rem;
        color: #fff;
      }
    }
  }
  .map-manage {
    display:flex;
    padding-left:0.3rem;
    color:white;
    // cursor:pointer;
    img {
      height:0.3rem;
      // margin:auto;
      margin-right:0.05rem;
      cursor:pointer;
    }
    span {
      padding:0.03rem 0.1rem 0.01rem 0.01rem;
      display:flex;
      font-size:0.18rem;
      cursor:pointer;
    }
  }
}
</style>