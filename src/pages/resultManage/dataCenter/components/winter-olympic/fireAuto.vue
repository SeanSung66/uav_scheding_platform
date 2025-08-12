<template>
  <div class="fire-data-manage">
    <div class="fire-info">
      <div class="header">
        <!-- 编辑栏 -->
        <div class="editor-header">   
          <div></div>
          <!-- 操作：批量删除 -->
          <div class="btn-img">
            <img :src="require('../auto/images/'+$store.state.themes+'/search.svg')" @click="handleSearchShow" alt />
            <img :src="require('../auto/images/'+$store.state.themes+'/delete.svg')" alt @click="handleShowDelete" />
            <!-- <i class="el-icon-menu icon" @click="handleShowMany"></i> -->
          </div>
        </div>
        <div class="edit-btn-group" v-show="editorButtonShow">
          <i class="el-icon-arrow-left" @click="cancel"></i>
          <div class="misstion-del-count"
              >已选{{ checkedLength }}个任务</div
          >
          <el-button
              size="mini"
              class="cancel"
              type="primary"
              @click.stop="handleCancel"
              >取消</el-button
          >
          <el-button
              size="mini"
              type="danger"
              class="delete"
              @click.stop="handleDelete"
              >删除</el-button
          >
        </div>
        <div class="time-searcher" v-show="timeSearchShow">
          <div class="fire-data-picker">
            <i class="el-icon-arrow-left" @click="cancel"></i>
            <el-date-picker
              class="date-picker"
              v-model="date"
              type="daterange"
              size="mini"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="yyyy-MM-dd"
              @change="changeDate">
            </el-date-picker>
          </div>

        </div>
    </div>
      <div class="fire-info-container"
        :style="{height: !timeSearchShow && !editorButtonShow ? 'calc(100% - 1.3rem)': 'calc(100% - 1.6rem)'}"
      >
        <div 
          class="fire-info-item"
          v-for="(item,index) in fireInfo"
          @dblclick="showBigImg(item.aiUrl, index)"
          @click="clickItemInfo(item)"
        >
          <img 
            :src="item.aiUrl" 
            ref="bigImage"
          ></img>
          <div class="check-box" v-show="delItemButtonShow">
            <el-checkbox v-model="item.checked" @change="handleItemChange"></el-checkbox>
          </div>
          <div 
            class="item-info"
            
          >
            <div class="type-info">
              <!-- <span>{{item.alarmName.slice(2,item.alarmName.length)}}</span>  -->
              <span>{{item.alarmName}}</span>
            </div>
            <span class="time-info">{{item.findTime}}</span>  
          </div>
        </div>
      </div>
      <div class="page-select">
        <span class="demonstration">共{{totalNum}}条记录</span>
        <el-pagination
          layout="prev,jumper,next"
          :total="totalNum"
          :current-page="currentPage"
          :page-size="pageSize"
          :page-count="pageCount"
          @current-change="handleCurrentChange"
          @prev-click="handleCurrentChange"
          @next-click="handleCurrentChange"
        >
        </el-pagination>
        <span class="demonstration">共{{pageCount}}页</span>
      </div>
    </div>
    <div 
      class="fire-earth-show"
      @click="hideBigImage"
    >
      <Earth
        ref="earth"
        :haveLayer="true"
        :layerConfig="layerConfig"
        :ctrlCenter="true"
        @handle-layer-operation="handleLayerOperation"
        @handle-attr-box-show="handleAttrBoxShow"
        @handle-layer-info-box="handleLayerInfoBox"
      >
      </Earth>
    </div>
    <img
      ref="bigImage"
      class="big-image"
      :src="bigImgSrc"
      v-show="bigImageShow"
      @mousewheel.prevent="imgZoom"
      :style="{transform:'scale('+imgScale+')'}"
    >
    </img>
    <div class="vector-layer-attr-container">
      <WOVectorLayerAttr
        ref="WOVectorLayerAttr"
      >
      </WOVectorLayerAttr>
    </div>
  </div>
</template>

<script>
import Earth from '../../../../air-plan/components/earth-center.vue' 
import WOVectorLayerAttr from "../../../../drone-live/woVectorLayerAttr.vue";
var time = null;
export default {
  props: {
    
  },
  components: {
    Earth,
    WOVectorLayerAttr,
  },
  
  computed: {
    pageCount(){
      return Math.ceil(this.totalNum/this.pageSize)
    },
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '3.3rem' : '.6rem',
          bottom: '.7rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    },
  },
  data(){
    return {
      checkedLength:0,
      delItemButtonShow:false,
      showTypeActive:"时间排序",
      editorButtonShow:false,
      timeSearchShow:false,
      isShowLayerManage: false, // 是否显示地图配置
      date: '',  
      searchText:"",
      fireInfo:[],
      currentPage:1,
      totalNum:0,
      pageSize:10,
      fireList:[],
      haveSpacialEffect:false,
      bigImageShow:false,
      bigImgSrc:'',
      clickItem:{},  // 临时存储地球添加的特效(在多次点击添加统一个特效时使用)
      imgScale:1,
      showBigImgList:[],
      layerOperationStyle:{
        right:'calc(1% + 3.3rem)'
      },
    }
  },

  mounted(){
    this.getCurrentPageInfo();
  },
  methods: {
    handleItemChange(){
      this.fireInfo.forEach(item=>{
        if(item.checked){
          this.checkedLength++;
        }
      })
    },
    cancel(){
      this.timeSearchShow = false;
      this.editorButtonShow = false;
      this.delItemButtonShow = false;
    },
    handleOtherTypeFlytoPosition(positionOrId) {
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    handleCancel(){
      this.fireInfo.forEach(item=>{
        item.checked=false;
      })
      this.checkedLength = 0;
    },
    handleDelete(){
      let delIDlist = [];
      this.fireInfo.forEach(item=>{
        if(item.checked){
          delIDlist.push(item.id);
        }
      })
      if(!delIDlist || !delIDlist.length){
        this.$message.error("未选中照片");
        return
      };
      this.$post('aiStreamInfo/batchDeleteAiStream', delIDlist).then(res=>{
        if(res.code===20000){
          this.$message.success("删除火情照片成功")
          this.getCurrentPageInfo();
        }
      }) 
      this.checkedLength = 0;
    },
    
    handleSearchShow() {
      this.timeSearchShow = !this.timeSearchShow;
      this.editorButtonShow = false;
    },
    handleShowDelete() {
      this.editorButtonShow = !this.editorButtonShow;
      this.timeSearchShow = false;
      this.delItemButtonShow = true;
    },

    handleAttrBoxShow(){
      this.$refs.WOVectorLayerAttr.openOSMLayerAttrBoxShow();
    },
    handleLayerInfoBox(data){
      this.$refs.WOVectorLayerAttr.setData(data);
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
    imgZoom(e){
      let direction = e.deltaY > 0 ? 'down' : 'up'
      if(direction == 'down'){
        if(this.imgScale > 0.5){
          this.imgScale -= 0.1;
        }
      }else{
        if(this.imgScale <1.1){
          this.imgScale += 0.1;
        }
      }
    },
    handleCurrentChange(val) {
      this.currentPage =val; 
      // this.fireInfo = [];
      this.getCurrentPageInfo();
    },
    changeDate(dataArray){
      this.getCurrentPageInfo()
    },
    getCurrentPageInfo(){
      let queryStr='';
      if(this.date){
        queryStr = `startTime=${this.date[0]}&endTime=${this.date[1]}`
      }
      this.$get(`aiStreamInfo/page/list/${this.currentPage}/${this.pageSize}?${queryStr}`).then(res=>{
        if(res.code===20000){
          this.fireInfo=[];
          const infoList = res.param.page.list;
          this.totalNum = res.param.page.totalCount;
          infoList.forEach(info=>{
            // if(info.aiUrl){
              this.fireInfo.push(
                {
                  ...info,
                  aiUrl:`http://${this.wsBaseUrl}${info.aiUrl}`,
                  // aiUrl:'http://139.159.189.231:8185//data/thumbnail/problem/record/2021-12-03-13-41-31/otherPhoto-194137-1638510090445.jpg'
                  checked:false,
                }
              )
            // }
          })
          // this.fireInfo.splice(0, 1);
        }
      })
    },
    /**
     * 点击火情信息时，在地球上添加火情并定位
     * 
     */
    clickItemInfo(item){
      // 单击触发
      clearTimeout(time);  //清除
      time = setTimeout(() => {
        this.bigImageShow = false;
        // 点击的特效是已经添加的特效->return ->使用this.clickItem临时存储已有特效， （直接判断Object是否相等吗?）
        if(this.clickItem === item){
          return 
        }
        this.clickItem = item
        // 判断地球是否已有特效 --> haveSpacialEffect, 
        if(this.haveSpacialEffect){
          this.$refs.earth.removeSpacialEffect();
          this.haveSpacialEffect=false;
        }
        // 判断火情类型 ： 烟雾 / 着火点 -item.alarmName("疑似着火点、疑似烟雾");
        if(!item.alarmName){
          this.$message.error("信息有误")
          return 
        }
        if(item.alarmName === "疑似着火点"){
          // 添加 火(方法中包含定位)
          this.$refs.earth.createFire2([item.lng, item.lat])
          this.haveSpacialEffect=true;
        } else {
          // 添加烟
          this.$refs.earth.createSmoke([item.lng, item.lat])
          this.haveSpacialEffect=true;
        }
      }, 300);
    },
    /**
     * 点击缩略图时显示 整幅影像
     */
    showBigImg(url, index){
      clearTimeout(time)
      // 显示整幅影像, 赋予影像地址
      // if(this.bigImgSrc===url)->点击的是同一个缩略图，取消显示
      // else 显示并赋值图像地址
      if(url.slice(url.length-4, url.length)==="null"){
        this.bigImageShow = false;
        this.$message.error("图片地址有误")
        return
      }
      this.bigImgSrc = url; 
      this.bigImageShow = true;
      
      // this.showBigImgList = []
      // this.showBigImgList.push({
      //   id:index,
      //   photoUrl: url,
      //   thumbnailUrl: 'https://fuss10.elemecdn.com/8/27/f01c15bb73e1ef3793e64e6b7bbccjpeg.jpeg',
      // });
      // const viewer = this.$el.querySelector("#images").$viewer;
      // viewer.index = 0;
      // viewer.show();
    }, 
    /**
     * 点击大图片的外部区域，隐藏大图片
     */
    hideBigImage(){
      this.bigImageShow=false;
    },
  }
}
</script>

<style lang="scss" scoped>
  .fire-data-manage {
    position: relative;
    top: -0.16rem;
    display:flex;
    height: calc(100% + 0.71rem);
    width: calc(100% + 0.16rem);
    .fire-info{
      z-index:10;
      width: 3.56rem;
      height:calc(100% + 0.5rem);
      background-color:rgba(5,29,40,0.6);
      .header {
        display:flex;
        flex-direction: column;
        justify-content:center;
        align-items:center;
        .editor-header {
          min-height: 0.4rem;
          display: grid;
          grid-template-columns: 80% 20% ;
          // padding: 0 0.16rem;
          align-items: center;
          width: 100%;
          @include borderSolidBottom(1px, "op2MainColor");
          justify-content: space-between;
          flex-wrap: wrap;
          @include backgroundColor("op04MainColor");
          
          .btn-img{
            width: 100%;
            display: grid;
            grid-template-columns: 50% 50%;
            align-items: center;
            .icon{
              font-size: .16rem;
              @include fontColor("mainColor");
              cursor: pointer;
              vertical-align: center;
            }
          }
        }
        .edit-btn-group{
          margin-left: 2%;
          display: grid;
          width: 100%;
          grid-template-columns:10% 45% 20% 20%;
          align-items: center;
          .el-icon-arrow-left{
            margin-left: 2%;
            margin-right: 7%;
            color:rgba(28, 193, 255, 0.9);
            font-size: 0.2rem;
          }
          .misstion-del-count{
            color: white;
          }
          .delete {
              width: 0.73rem;
              height: 0.24rem;
              border-radius: 2px;
              border: none;
              color: #000;
              background-color: rgba(239, 33, 0, 1);
          }
          .cancel {
              width: 0.73rem;
              height: 0.24rem;
              border-radius: 2px;
              border: none;
              color: #000;
              background-color: rgba(28, 193, 255, 1);
          }
        }
        .fire-data-picker {
          // display:flex;
          margin-left: 0.05rem;
          width:93%;
          display: flex;
          align-items: center;
          justify-content:space-between;
          height: calc(100% - 0.4rem);       
          @include bgUrl("../../../images/", "/content_bg.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          position: relative;
          overflow: hidden;
          .el-icon-arrow-left{
            margin-left: 2%;
            margin-right: 7%;
            color:rgba(28, 193, 255, 0.9);
            font-size: 0.2rem;
          }
          /deep/ .el-range-input{
            background:transparent;
            color:rgba(255,255,255,0.6);
          }
          /deep/ .el-range-separator{
            color:rgba(255,255,255,0.6);
          }
        }
        .fire-search-box /deep/{
          width: 30%;
          height: calc(100% - 1rem); 
          display: flex;
          justify-content: center;
          align-items: center;
          .el-input {
            height: 0.32rem;
            width: 3.68rem;
          }
          .el-input__inner {
            height: 0.32rem;
            padding: 0.1rem 0.16rem 0.1rem 0.16rem;
            color: #fff;
            background-color: transparent;
            text-align: left;
            @include borderSolidBottom(1px, "op2MainColor");
            @include borderColor("op6MainColor");
          }
          .el-input__inner:focus {
            @include borderColor("op6MainColor");
          }
        }
      }
      .fire-info-container{
        // height: calc(100% - 1.3rem);
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        margin-top: 0.1rem;
        overflow: auto;
        .fire-info-item {
          margin-bottom:0.1rem;
          // display:grid;
          // grid-template-columns: 50% 50%;
          // background-color: rgba(125, 0, 0, 0.4);
          // @include borderSolid(1px, "op2MainColor");
          align-items: center;
          justify-content:center;
          .item-info {
            height:0.2rem;
            // background:lawngreen;
            color: #fff;
            text-align: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            .type-info{
              position: relative;
              top:-0.28rem;
              width: 100%;
              padding:0.03rem 0 0.03rem 0;
              background: rgba(5,29,40,0.6);
            }
            .time-info {
              position: relative;
              top:-0.2rem;
              // left:-0.5rem;
            }
          }
          img {
            width:100%;
            height: 168px;
          }
          .check-box {
            position: relative;
            // float: left;
            width: 0.5rem;
            height: 0.5rem;
            // background: rgba(255, 255, 255,1);
            top:-73%;
            left: 95%;
            .el-checkbox {
              /deep/ .el-checkbox__input{
                .el-checkbox__inner {
                  background-color: transparent;
                }
              }
            }
          }
        }
        
      }
      .page-select{
        display: flex;
        justify-content: center;
        align-items: center;
        .demonstration{
          display: inline-block;
          color:rgba(28, 193, 255, 0.7);
        }
        /deep/ .el-pagination{
          // width:50%;
          // background:red;
          .btn-prev {
            background:transparent;
            color:rgba(28, 193, 255, 0.7);
          }
          .el-pager{
            .number{
              background:transparent;
              color:rgba(28, 193, 255, 0.7);
            }
            .el-icon-more{
              background:transparent;
              color:rgba(28, 193, 255, 0.7);
            }
            .active{
               color:rgba(28, 193, 255, 1);
            }
            .el-icon-d-arrow-left{
              background:transparent;
            }
            .el-icon-d-arrow-right{
              background:transparent;
            }
          }
          .btn-next{
            background:transparent;
            color:rgba(28, 193, 255, 1);
          }
          .el-pagination__jump{
            margin-left: 0;
            color: rgba(28, 193, 255, 0.7);
            .el-input{
              color: rgba(28, 193, 255, 0.7);
              input {
                border:none;
                color: rgba(28, 193, 255, 0.7);
              }
            }
          }
        }
      }
    }
    .fire-earth-show { 
      z-index: 1;
      position:absolute;
      width: 100%;
      height: 100%;
      background:rgba(255,255, 255,0.3);
    }
  }
.big-image{
  position: absolute;
  left : 10%;
  right: 0;
  top: 4%;
  bottom: 0;
  margin: 0 auto;
  width:80%;
  // height: 90%;
  z-index: 15;
}
::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}
.vector-layer-attr-container{
  position: absolute;
  left: 20%;
  top:1%;
  z-index:10;
}
</style>