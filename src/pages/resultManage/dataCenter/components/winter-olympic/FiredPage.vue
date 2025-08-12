<template>
<div class="fired-page" 
>
  <div :class="['pclist', {'pclist-hide': hideList}]" 
    v-loading="gisAnalysisLoading" 
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <!-- 属性图层 -->
    <div class="pclist-title">
      <div class="pclist-title-txt"><span>属性图层</span></div>
      <!-- <div class="time-picker"></div> -->
      <div class="search-input">
        <!-- <el-input
          v-model="filterText"
          placeholder
          v-show="searchShow"
        ></el-input> -->
        <!-- <img
          @click="changeSearchShow"
          class="icon"
          :src="require(`../../../images/${$store.state.themes}/search.svg`)"
          alt=""
        />
        <i
          class="el-icon-delete icon"
          @click="deletePCOrth"
        ></i> -->

        <!-- <img class="icon" @click="toUpload" :src="require(`./assets/${$store.state.themes}/upload.svg`)" /> -->
      </div>
    </div>
    <div
      class="pclist-tree"
      :style="'height: calc(50% - 0.4rem)'"
    >
      <div
        class="list-item"
        v-loading="loadingList"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0)"
      >
        <el-tree
          ref="tree"
          node-key="id"
          default-expand-all
          :data="layerData"
          :props="defaultProps"
          :filter-node-method="filterNode"
          :show-checkbox="true"
          @node-click="handleNodeClick"
          @check="handleCheckChange"
        >
        </el-tree>
        <!-- :load="loadNode" -->
      </div>
    </div>
    <!-- 范围图层 -->
    <div class="pclist-title">
      <div class="pclist-title-txt"><span>范围图层</span></div>
      <div class="search-input">
        <!-- <img
          @click="changeSearchShow"
          class="icon"
          :src="require(`../../../images/${$store.state.themes}/search.svg`)"
          alt=""
        /> -->
        <i
          class="el-icon-delete icon"
          @click="deletePCOrth"
        ></i>
      </div>
    </div>
    <div
      class="pclist-tree"
      :style="'height: calc(50% - 1.06rem)'"
    >
      <div
        class="list-item"
        v-loading="loadingList"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0)"
      >
        <el-tree
          ref="rangeTree"
          node-key="id"
          default-expand-all
          :data="rangeLayerData"
          :props="rangeDefaultProps"
          :show-checkbox="true"
          @check="rangeHandleCheckChange"
          @node-click="rangeHandleClick"
        >
        </el-tree>
      </div>
    </div>
    <!-- 添加图层和绘制工具 -->
    <div class="pclist-bottom">
      <div
        class="pclist-bottom-btn"
        @click="markByHand"
      >{{mappingStatu}}</div>
      <!-- v-if="typeId === 24" -->
      <div
        class="pclist-bottom-btn"
        @click="startGISAnalysis"
      >
        空间分析
      </div>
    </div>
  </div>
  <div class="earth-container"  @contextmenu.prevent="earthRightClick()"
    v-loading="gisAnalysisLoading" 
    element-loading-text="努力计算中，请耐心等待"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.8)"
  >
    <Earth
      ref="earth"
      :haveLayer="true"
      :layerConfig="layerConfig"
      @handle-layer-operation="handleLayerOperation"
    >
    </Earth>
  </div>
  <div class="result-info">
    <woVectorLayerAttr
      ref="layerAttrBox"
    >
    </woVectorLayerAttr>
  </div>
  <div class="stop-analysis-btn" v-show="gisAnalysisLoading">
    <el-button type="primary" round @click="stopAnalysis">停止计算</el-button>
  </div>
</div>
</template>

<script>
import Earth from '../../../../air-plan/components/earth-center.vue' 
import woVectorLayerAttr from '../../../../drone-live/woVectorLayerAttr'
export default {
  props: {

  },
  components: {
    Earth,
    woVectorLayerAttr,
  },
  data(){
    return {
      mapping:false,
      loadingList: false, //
      hideList:false,
      filterText:"属性图层",
      title:"属性图层",
      gisAnalysisLoading:false,
      layerData:[
        {
          id: 1,
          label: '受损分析图层选择',
          children: [{
            id: 3,
            label: '树木损毁数量',
          },{
            id: 4,
            label: '损毁林分蓄积量',
          },{
            id:5,
            label:'损毁林分生物量',
          }]
        }
      ],
      rangeLayerData:[
        {
          id: 2,
          label: '可选图层',
          children: [],
        }
      ],
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      rangeDefaultProps: {
        children: 'children',
        label: 'label'
      },
      layerConfig: {
        styleObj: {
          right:this.isShowLayerManage ? '3.3rem' : '.6rem',
          bottom: '.85rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      },
      checkedRange:undefined,
      checkedLayer:undefined,
      firedNum:[0,0,0,0,0,0,0,0,0,0],
      firedInfo:{
        name:"林木受损信息",
        children:[
          
        ]
      },
      treeKind:["云杉","桦树","樟子松","金叶榆","慢生杨","落叶松","灌杂","丁香","椴树","其他"],
      isShowLayerManage:false,
    }
  },
  computed: {
    mappingStatu(){
      return this.mapping ? "停止绘制" : "增加范围"
    }
  },
  mounted(){
    let viewer = window['viewerStr'];
    this.viewer= viewer;
    // this.$get('/mapPlotting/page?source=2').then(res=>{
    this.refreshRangeLayer();
    this.$refs.layerAttrBox.OSMLayerAttrBoxShow=false;
  },
  methods: {
    stopAnalysis(){
      this.$refs.layerAttrBox.OSMLayerAttrBoxShow=false;
      this.gisAnalysisLoading = !this.gisAnalysisLoading;
    },  
    deletePCOrth(){
      console.log("deletePCOrth");
      if(!this.checkedRange){
        this.$message.error("没有选择要删除的范围");
        return 
      }
      if(this.checkedRange){
        this.$post('/mapPlotting/delete',
        [this.checkedRange.id]
        ).then(res=>{
          if(res.code=== 20000){
            this.refreshRangeLayer();
          }
        })
      }
    },
    changeSearchShow(){

    },
    handleNodeClick(data) {
      console.log(data);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    handleCheckChange(data, checked) {
      let id=175;
      if(data.label==="树木损毁数量" || data.label==="损毁林分蓄积量") {
        id=175
      }else{
        id=173
      }
      console.log(data, checked);
      // 将el-tree 设置为单选
      this.layerData[0].children.forEach(item=>{
        if(item.id!==data.id){
          this.$refs.tree.setChecked(item,false);
        }
      })
      if(checked.checkedKeys.length) {
        this.$refs.earth.removePrimitive();
        this.checkedLayer = data;
        // console.log(this.$refs.earth.$children[2].$children[1].$children[0])
        // console.log(this.$refs.earth.$children[2])
        this.$refs.earth.toggleTubeJson(id, data.name);
      }else{
        this.checkedLayer = undefined;
        this.$refs.earth.removePrimitive();
      }
    },
    /**
    * 绘制完成后鼠标右键点触发
    */
    earthRightClick(){
      console.log("鼠标右键");
      setTimeout(() => {
        this.refreshRangeLayer();
      }, 500);
    },
    /**
     * 刷新范围图层
     */
    refreshRangeLayer() {
      this.rangeLayerData[0].children = [];
      this.$get('/mapPlotting/page?source=2').then(res=>{
        res.param.result.records.forEach(item=>{
          this.rangeLayerData[0].children.push({id: item.id, label: item.name,pointList:item.pointList})
        })
      })
    },
    /**
     * 范围图层选中事件,加载和跳转 
     */
    rangeHandleCheckChange(data, checked){
      console.log(data,checked);
      this.rangeLayerData[0].children.forEach(item=>{
        if(item.id!==data.id){
          this.$refs.rangeTree.setChecked(item,false);
        }
      })
      if(checked.checkedKeys.length){
        this.rangePolygon && this.$refs.earth.removePolygon(this.rangePolygon);
        this.checkedRange = data;
        let coord = data.pointList
        this.rangePolygon = this.$refs.earth.addPolygonWO(coord);
      }else{
        // 取消选中
        this.checkedRange = undefined;
        this.rangePolygon && this.$refs.earth.removePolygon(this.rangePolygon);
      }
    },
    rangeHandleClick(data,checked){
      console.log(data, checked.checked);
      if(checked.checked){
        let coord = data.pointList;
        this.$refs.earth.flyToPosition([coord[0], coord[1], 15000]);
      }
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
    /**
     * 点击添加图层按钮触发，手动添加绘制图层，
     */
    markByHand(){
      this.mapping = !this.mapping;
      if(this.mapping){
        this.$refs.earth.$children[2].$children[0].$children[1].source=2;
        this.$refs.earth.$children[2].$children[0].$children[1].startMapping(true);
        this.$refs.earth.$children[2].$children[0].$children[1].handleClickItem({
          name: "面",
          type: "area"
        });
      }else{
        this.$refs.earth.$children[2].$children[0].$children[1].source=1;
        this.$refs.earth.$children[2].$children[0].$children[1].startMapping(false);
        this.$refs.earth.$children[2].$children[0].$children[1].handleClose();
      }
    },
    startGISAnalysis() {
      this.$refs.layerAttrBox.OSMLayerAttrBoxShow=false;
      this.firedInfo.children=[];
      if(!this.checkedRange){
        this.$message.error("没有选择过火范围");
        return
      }
      if(!this.checkedLayer){
        this.$message.error("没有选择需要分析的图层");
        return
      }
      // 获取选中的图层坐标
      console.log("startGISAnalysis");
      this.gisAnalysisLoading=true;
      // 计算多边形面积
      let firedArea = this.$refs.earth.$children[2].$children[0].$children[1].getAreaString(this.checkedRange.pointList);
      let polygonArray=[];
      for(let j=0;j<this.checkedRange.pointList.length;j+=3){
        polygonArray.push([Number(this.checkedRange.pointList[j]), Number(this.checkedRange.pointList[j+1])])
      }
      polygonArray.push([Number(this.checkedRange.pointList[0]), Number(this.checkedRange.pointList[1])]);
      let id=175;
      if(this.checkedLayer.label==="树木损毁数量" || this.checkedLayer.label==="损毁林分蓄积量") {
        id=175
        
      }else{
        id=173
      }
      this.$post("/gisdataFileRoute/getAirline", { id:id}).then((res) => {
        let data = JSON.parse(res.param.jsonBody);
        let firedAllNum =0, Accumulation =0 ,Biomass =0; // Accumulation：蓄积量，Biomass：生物量
        for(let i=0; i<data.features.length; ++i) {
          let feature = data.features[i];
          let pointCor = [feature.geometry.coordinates[0],feature.geometry.coordinates[1]];
          if(this.$refs.earth.booleanContains(pointCor, polygonArray)){
            firedAllNum++;
            this.checkedLayer.label==="损毁林分蓄积量" ? Accumulation+=Number(feature.properties["蓄积量"]) : ""
            this.checkedLayer.label==="损毁林分生物量" ? Biomass+=Number(feature.properties["生物量"]) : ""
            if(feature.properties["优势树种"] && this.treeKind.indexOf(feature.properties["优势树种"])!==-1){
              let idx = this.treeKind.indexOf(feature.properties["优势树种"]);
              this.firedNum[idx]++;
            }else{
              console.log(feature.properties["优势树种"])
              this.firedNum[this.firedNum.length-1]++;
            }
          }
        }
        this.firedInfo.children.push({
          name:"受损总数",value:firedAllNum+"颗"
        })
        this.firedInfo.children.push({
          name:"受损总面积",value:firedArea
        })
        if(this.checkedLayer.label==="损毁林分蓄积量"){
          this.firedInfo.children.push({
            name:"受损总亩蓄积",value:Accumulation.toFixed(3)+"平方米"
          })
        }else if(this.checkedLayer.label==="损毁林分生物量"){
          this.firedInfo.children.push({
            name:"受损总生物量",value:Biomass.toFixed(3)
          })
        }
        this.treeKind.forEach((item, index) => {
          this.firedInfo.children.push(
            { name:item,value:this.firedNum[index]+"颗"}
          )
        });
        this.$refs.layerAttrBox.setData(this.firedInfo);
        this.$refs.layerAttrBox.OSMLayerAttrBoxShow=true;
        this.gisAnalysisLoading=false;
      })
     
    },
  }
}
</script>

<style lang="scss" scoped>
.fired-page{
  position: absolute;
  top: 0.645rem; //1.12rem;
  left: 0.645rem;
  width: 100%;
  height: 95%;
  display: flex;
  .pclist {
    width: 3.5rem;
    height: 98%;
    background: rgba(5, 29, 40, 1);
    transition: all 0.5s;
    z-index:99999 !important;
    &-hide {
      left: -3.2rem;
    }
    &-title {
      display: flex;
      justify-content: space-between;
      // width: 100%;
      height: 0.4rem;
      @include fontColor("mainColor");
      font-size: 0.14rem;
      padding: 0 0.16rem;
      line-height: 0.4rem;
      @include borderSolidBottom(0.01rem, "op6MainColor");
      &-upload {
        //   margin-left: 2rem;
        margin-top: 0.13rem;
        //   display: inline-block;
        cursor: pointer;
      }
      .search-input {
        width: 70%;
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .search {
          width: 0.16rem;
          height: 0.16rem;
          margin-left: 0.05rem;
          cursor: pointer;
        }
        .icon {
          font-size: 0.16rem;
          @include fontColor("mainColor");
          margin-left: 0.1rem;
          cursor: pointer;
          &.disabled {
            color: #a1a7a6;
            cursor: not-allowed;
          }
        }
        /deep/ .el-input__inner {
          height: 0.3rem;
        }
      }
    }
    &-tree {
      height: calc(100% - 1.06rem);
      /deep/.el-loading-mask {
        background-color: rgba(0, 0, 0, 0);
      }
      /deep/.el-input {
        margin: 0.1rem 0.12rem;
        // width: -webkit-fill-available;
        width: 2.9rem;
        .el-input__inner {
          color: #fff;
          background: none;
          @include borderSolid(1px, "op2MainColor");
          height: 0.3rem;
        }
        .el-input__inner:focus {
          background: rgba(0, 198, 255, 0.2);
          @include borderSolid(1px, "op2MainColor");
        }
        .el-input__icon {
          line-height: 30px;
        }
      }
      overflow-y: auto;
      position: relative;
      &::-webkit-scrollbar {
        /*滚动条整体样式*/
        width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
        height: 40px;
      }
      &::-webkit-scrollbar-thumb {
        /*滚动条里面小方块*/
        border-radius: 10px;
        background: rgba(0, 198, 255, 0.6);
      }
      &::-webkit-scrollbar-track {
        /*滚动条里面轨道*/
        opacity: 0;
      }
      .list-item {
        margin-top: 0.1rem;
        display: flex;
        justify-content: space-between;
        padding: 0rem 0.03rem;
        cursor: default;
        user-select: none;
        overflow: hidden;
        font-size: 0.14rem;
        /deep/.el-tree {
          color: rgba(255, 255, 255, 1);
          background: none;
          width: 100%;
          padding: 0 0.15rem;
          box-sizing: border-box;
          .el-tree-node__content {
            margin-bottom: 0.06rem;
            .el-checkbox {
              display: none;
            }
            &:hover {
              background: none;
              .el-tree-node__label {
                // height: 0.2rem;
                background: rgba(90, 129, 139, 0.4);
              }
            }
          }
          .el-tree-node__children{
            .el-checkbox {
              display: block;
            }
          }
          > .el-tree-node > .el-tree-node__content {
            width: 100%;
            @include borderSolid(1px, "op2MainColor");
            border-radius: 2px;
            height: 0.32rem;
            .el-tree-node__label {
              font-size: 0.15rem;
            }
          }

          .el-checkbox__inner {
            @include borderColor("op6MainColor");
            background-color: transparent;
          }
          .el-tree-node__expand-icon {
            @include fontColor("op6MainColor");
          }
          .el-tree-node__expand-icon.is-leaf {
            color: transparent;
          }
          .el-tree-node:focus > .el-tree-node__content {
            background: none;
          }
          .el-tree__empty-block {
            width: 280px;
            margin: 0.16rem;
            .el-tree__empty-text {
              width: 100%;
              margin: 0 auto;
              color: rgba(255, 255, 255, 0);
            }
          }
          .el-tree-node__label,
          .el-checkbox {
            line-height: 0.2rem;
          }
        }
        /deep/ .el-loading-spinner {
          .el-loading-text {
            @include fontColor("op6MainColor");
          }
          i {
            @include fontColor("op6MainColor");
          }
        }
      }
      .list-item-kml {
        @extend .list-item;
        /deep/.el-tree {
          .custom-tree-node {
            // width: 100%;
            width: calc(100% - 0.28rem);
            display: flex;
            justify-content: space-between;
            align-items: center;
            .el-icon-more {
              @include fontColor("mainColor");
            }
            .kml-opeartion {
              position: absolute;
              top: 0;
              right: -0.8rem;
              display: flex;
              flex-wrap: wrap;
              width: 0.8rem;
              height: 0.88rem;
              padding-top: 0.08rem;
              background-color: rgba(0, 0, 0, 0.6);
              z-index: 999;
              > span {
                display: block;
                width: 100%;
                height: 0.24rem;
                line-height: 0.24rem;
                text-align: center;
                cursor: pointer;
                &:hover {
                  @include fontColor("mainColor");
                }
              }
            }
          }
        }
        /deep/.el-tree > .el-tree-node > .el-tree-node__content {
          position: relative;
          border: none !important;
          .el-tree-node__expand-icon {
            display: none;
          }
          .label-container {
            width: 100%;
            overflow: hidden;
            margin-right: 0.16rem;
            text-overflow: ellipsis;
          }
        }
      }
      /deep/ .is-disabled {
        display: none;
        // .el-tree-node__content {
        //   .el-tree-node__label {
        //     color: #f00;
        //   }
        // }
      }

      .list-empty {
        display: block;
        /deep/ .el-tree__empty-block {
          // width: 80% !important;
          // width: 300px !important;
          margin-left: 0 !important;
        }
      }
    }
    &-bottom {
      // position: relative;
      bottom: 0;
      height: 0.64rem;
      @include borderSolidTop(0.01rem, "op6MainColor");
      display: flex;
      align-items: center;
      justify-content: space-around;
      &-btn {
        @include bgUrl("../../../../analyse-center/image/", "/analyse_btn.png");
        background-repeat: no-repeat;
        background-size: 100% 100%;
        width: 1.4rem;
        height: 0.4rem;
        line-height: 0.4rem;
        text-align: center;
        @include fontColor("mainColor");
        cursor: pointer;
        // &:hover {
        //     color: #555;
        // }
      }
    }
    &-switch {
      position: absolute;
      top: 50%;
      left: 100%;
      width: 0.16rem;
      height: 0.32rem;
      transform: translateY(-50%);
      cursor: pointer;
      // border: 1px #f00 solid;
      &-hide {
        img {
          transform: rotate(180deg);
        }
      }
    }
  }
  // display: flex;
  .earth-container{
    position: absolute;
    left:2.5rem;
    top: 0;
    width: calc(100% - 3.15rem);
    height:100%;
    z-index:1;
  }
  .result-info{
    position: absolute;
    right:0.8rem;
    top: 0.1rem;
    // width:4.5rem;
    // heigth:3rem;
    z-index:9;
  }
  .stop-analysis-btn{
    position: absolute;
    top:43%;
    left:52%;
    z-index: 999;
  }
}


.el-popper {
  margin-right: -0.8rem !important;
  /deep/.popper__arrow {
    display: none;
  }
}
.el-dropdown-menu {
  width: 0.8rem;
  height: 0.88rem;
  padding: 0;
  display: flex;
  margin-left: 0.2rem;
  margin-top: -0.1rem;
  flex-direction: column;
  justify-content: space-around;
  border-radius: 0;
  border: none;
  background-color: rgba(0, 0, 0, 0.8);
  .el-dropdown-menu__item {
    display: block;
    width: 100%;
    height: 0.24rem;
    padding: 0;
    line-height: 0.24rem;
    text-align: center;
    font-size: 0.14rem;
    color: #fff;
    cursor: pointer;
    outline: 0;
  }
  .el-dropdown-menu__item:hover {
    @include fontColor("mainColor");
    background: none;
  }
}
/deep/ .el-table{
  .el-table__header-wrapper{
    .el-table__header tr{
      background: transparent;
    }
  }
}
</style>