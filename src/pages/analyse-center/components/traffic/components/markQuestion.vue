<template>
  <div class="defecting-mark">
    <div class="date">
      <i class="el-icon-arrow-left icon" @click="hideMark"></i>
      <span class="date-txt">{{currentPhoto.createTime}}</span>
    </div>
    <div class="main">
      <ui-marker
        ref="aiPanel-editor"
        class="leftPic"
        :uniqueKey="uuid"
        :ratio="16 / 9"
        :imgUrl="`http://${this.wsBaseUrl}${currentPhoto.thumbnailUrl}`"
        @vmarker:onUpdated="onUpdated"
        @vmarker:onImageLoad="onImageLoad"
        @vmarker:onAnnoAdded="onDrawOne"
        @vmarker:onAnnoSelected="onSelect"
        @vmarker:onReady="onReady"
        v-bind:readOnly="false"
      ></ui-marker>
      <div class="right">
        <div class="rightList">
          <div class="title">缺陷列表</div>
          <div class="content">
            <div v-for="(item, index) in markList" :key="index" class="content_item">
              <el-select v-model="item.typeId" placeholder="请选择" style="width:90%" @change="(value)=>{changeDefectName(value,index)}">
                <el-option
                  v-for="typeItem in defectList"
                  :key="typeItem.id"
                  :label="typeItem.name"
                  :value="typeItem.id">
                </el-option>
              </el-select>
              <i class="el-icon-circle-close icon" @click.stop="delMark(index, item)"></i>
            </div>
          </div>
        </div>
        <el-button type="primary" @click="save()" class="save" :class="isSaving ? 'saving': ''">{{isSaving ? "保存中..." : "保  存"}}</el-button>
      </div>
    </div>
  </div> 
</template>

<script>
const uuid = require("node-uuid");
import { AIMarker } from "vue-picture-bd-marker";
export default {
  props:{
    currentPhoto:{
      default: function () {
        return {}
      },
      type: Object
    },
    defectList:{
      default: function () {
        return []
      },
      type: Array
    },
  },
  data() {
    return {
      markList: [],
      selectRenderIndex: 0, // 选中的缺陷的索引
      number: 0,  // 图片默认名数值
      uuid: uuid.v1(),
      value: '',
      pic: `http://${this.wsBaseUrl}`, // 
      isSaving: false,  // 标记是否保存中
    }
  },
  mounted(){
    // this.getOriginalMark()
  },
  methods:{
    // 生成原有标记
    getOriginalMark(){
      if(this.currentPhoto.defectInfoEntityList && this.currentPhoto.defectInfoEntityList.length){
        this.currentPhoto.defectInfoEntityList.forEach((item, index)=>{
          let randerlists = [
            {
              tag: item.id,
              tagName: item.type,
              position: {
                x:item.x,
                y:item.y,
                x1:item.x1,
                y1:item.y1,
              },
              uuid: item.id,
              // node: randerList[i].note,
              typeId: item.typeId,
              defectType: item.typeId,
            },
          ];
          this.randerMark(randerlists);
        })
      }
    },
    //渲染生成
    randerMark(list) {
      this.$refs["aiPanel-editor"].getMarker().renderData(list);
      var select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
      select.children[1].innerHTML = list[0].tagName;
      this.selectRenderIndex = this.markList.length - 1;
      this.addTitle(this.selectRenderIndex)
      // this.form.note[this.selectRenderIndex] = list[0].note;
    },
    // 图片加载完成后回调，不包含data:image格式。回调参数,data=
    onImageLoad(data) {
      // this.getOriginalMark()
    },
    onReady(data) {
      this.getOriginalMark()
    },
    // 当画完一个标注框时回调，参数为data【标注数据】, uniqueKey
    onDrawOne() {
      this.number++;
      this.$refs["aiPanel-editor"].getMarker().setTag({
        tagName: "COL_" + this.number,
        tag: this.uuid,
        resultId: this.id,
        typeId: this.defectClass
      });
      this.markList = this.$refs["aiPanel-editor"].getMarker().getData();
      this.selectRenderIndex = this.markList.length - 1;
      // var selectid = document.getElementsByClassName("selected")[0].dataset.uuid;
    },
    // 当选中图片上的标注框时回调，参数为data【标注数据】, uniqueKey
    onSelect() {
      var selectid = document.getElementsByClassName("selected")[0].dataset.uuid;
      this.markList.forEach((item,index)=>{
        if(item.uuid == selectid){
          this.selectRenderIndex = index
        }
      })
    },
    //当标注框位置或者标框属性发生改动时回调，参数为data【标注数据】,uniqueKey
    onUpdated(updatedList) {
      let markDom = document.getElementsByClassName("annotation"); // 标记的dom
      for (let i = 0; i < updatedList.length; i++) {
        if (markDom[i] && this.markList[i]) {
          if (this.markList[i].uuid == markDom[i].dataset.uuid) {
            let position = {x:markDom[i].style.left,x1:`${Number(markDom[i].style.left.replace(/%/g, "")) +
                Number(markDom[i].style.width.replace(/%/g, ""))}%`,y:markDom[i].style.top,y1:`${Number(markDom[i].style.top.replace(/%/g, "")) +
                Number(markDom[i].style.height.replace(/%/g, ""))}%`}
            let y = Number((position.y).split("%")[0])
            let imgDomHeight = document.getElementsByClassName("vmr-ai-panel")[0].offsetHeight
            if(y < 0.5){  // 如果标记离顶部不到0.5%，则定义为0.5%(强行修复插件bug)
              position.y = "0.5%"
              markDom[i].style.top = position.y
              this.$refs["aiPanel-editor"].getMarker().setTag({
                ...updatedList[i],
                position
              });
            }
            if(y * imgDomHeight/100 < 32){
              this.$nextTick(()=>{
                markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "-32px"
                markDom[i].getElementsByClassName("g-image-op")[0].style.top = "auto"
              })
            } else {
              markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "auto"
              markDom[i].getElementsByClassName("g-image-op")[0].style.top = "-32px"
            }
            this.markList[i].position = position;
          }
        }
      }
    },
    // 改变标记缺陷名 
    changeDefectName(id, index){
      this.$forceUpdate()
      this.selectRenderIndex = index
      let name = ""
      this.defectList.forEach((item,index)=>{
        if(id == item.id){
          name = item.name
        }
      })
      this.$refs["aiPanel-editor"].getMarker().getData()[index].tagName = name
      var select = document.getElementsByClassName("g-image-op-content")[index];
      select.children[1].innerHTML = name;
      this.addTitle(this.selectRenderIndex)
    },
    addTitle(i){
      var selectid = document.getElementsByClassName("annotation");
      selectid[i].getElementsByClassName('g-image-op')[0].setAttribute('title',this.markList[i].tagName)
    },
    //删除标记
    delMark(index, item) {
      var selectid = document.getElementsByClassName("annotation");
      for (let i = 0; i < selectid.length; i++) {
        if (selectid[i].dataset.uuid == item.uuid) {
          selectid[i].remove();
        }
      }
      this.$refs["aiPanel-editor"].getMarker().getData().splice(index, 1);
    },
    // submitData(width, height){
    //   let submitList = this.markList.map((item)=>{
    //     // 获取2点坐标的像素格式
    //     let pixelX = width * item.position.x.replace(/[^\d.]/g,'') / 100
    //     let pixelY = height * item.position.y.replace(/[^\d.]/g,'') / 100
    //     let pixelX1 = width * item.position.x1.replace(/[^\d.]/g,'') / 100
    //     let pixelY1 = height * item.position.y1.replace(/[^\d.]/g,'') / 100
    //     let markWidth = pixelX1 - pixelX
    //     let markHeight = pixelY1 - pixelY
    //     return {
    //       x: item.position.x,
    //       y: item.position.y,
    //       x1: item.position.x1,
    //       y1: item.position.y1,
    //       typeId: item.typeId,
    //       type: item.tagName,
    //       pixelX,
    //       pixelY,
    //       width: markWidth,
    //       height: markHeight
    //     }
    //   })
    //   this.$post(`/stationIdentifyRecord/update/defect/info/${this.currentPhoto.id}`,submitList).then((res)=>{
    //     this.isSaving = false
    //     if(res.code === 20000){
    //        this.$message({
    //         type:'success',
    //         message: "保存成功"
    //       })
    //       this.hideMark(1)
    //     } else {
    //       this.$message({
    //         type:'warning',
    //         message: res.msg
    //       })
    //     }
    //   })
    // },
    // // 保存标记
    // save(){
        // if(this.isSaving){
        //   this.$message.warning("正在保存中，请稍候");
        //   return false;
        // }
    //   let empty = this.markList.some((item)=>{
    //     return !item.typeId
    //   })
    //   if(empty){
    //     this.$message.error("有尚未选择缺陷的标记");
    //     return false;
    //   }
    //   this.isSaving = true
    //   // 获取当前标记原图的宽高
    //   let imgUrl = `http://${this.wsBaseUrl}${this.currentPhoto.photoUrl}`
    //   let img = new Image()
    //   img.src = imgUrl
    //   // 判断是否有缓存
    //   if(img.complete){
    //     this.submitData(img.width, img.height)
    //   }else{
    //     // 加载完成执行
    //     img.onload = ()=>{
    //       this.submitData(img.width, img.height)
    //     }
    //     img.οnerrοr = ()=>{
    //       console.log("原图获取失败", this.currentPhoto.photoUrl)
    //     }
    //   }
    // },
    // 保存标记
    save(){
      if(this.isSaving){
        this.$message.warning("正在保存中，请稍候");
        return false;
      }
      let empty = this.markList.some((item)=>{
        return !item.typeId
      })
      if(empty){
        this.$message.error("有尚未选择缺陷的标记");
        return false;
      }
      this.isSaving = true
      let submitList = []
      submitList = this.markList.map((item)=>{
        return {
          x: item.position.x,
          y: item.position.y,
          x1: item.position.x1,
          y1: item.position.y1,
          typeId: item.typeId,
          type: item.tagName
        }
      })
      this.$post(`/stationIdentifyRecord/update/defect/info/${this.currentPhoto.id}`,submitList).then((res)=>{
        this.isSaving = false
        if(res.code === 20000){
           this.$message({
            type:'success',
            message: "保存成功"
          })
          this.hideMark(1)
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      })
    },
    // 隐藏标记页面
    hideMark(refresh = 0){
      this.$emit("hideMark", refresh)
    },
  }, 
  components: {
    "ui-marker": AIMarker     
  }
}
</script>

<style lang="scss" scoped>
  .defecting-mark{
    position: absolute;
    top: -0.86rem;
    left: 0;
    bottom: 0;
    right: 0;
    padding: 0 .16rem;
    @include bgUrl("/img/", "/center_bgc.png");
    background-size: cover;
    .date{
      font-size: .14rem;
      .icon{
        @include fontColor("mainColor");
        cursor: pointer;
      }
      .date-txt{
        color: rgba(255, 255, 255, 0.8);
        margin-left: .12rem;
      }
    }
    .main{
      margin-top: .16rem;
      display: flex;
      justify-content: space-between;
      .leftPic{
        flex: 3;
        max-width: 70%;
      }
      .right{
        flex: 1;
        margin-left: .08rem;
        font-size: .16rem;
        .rightList{
          @include borderSolid(1px, "op2MainColor");
          height: calc(100vh - 3rem);
          overflow: hidden;
          display: flex;
          flex-wrap: wrap;
          flex-direction: column;
          .title{
            padding: .11rem .16rem;
            color: #fff;
            @include borderSolidBottom(1px, "op2MainColor");
            .icon{
              font-size: .14rem;
              @include fontColor("mainColor");
              margin-left: .16rem;
            }
          }
          .content{
            flex: 1;
            padding: .16rem;
            overflow: hidden;
            overflow-y: auto;
            .content_item{
              margin-bottom: .16rem;
            }
            .icon{
              font-size: .16rem;
              @include fontColor("mainColor");
              margin-left: .16rem;
              cursor: pointer;
            }
          }
        }
        .save{
          width: 100%;
          margin-top: .08rem;
          &.saving{
            background: #525151;
            cursor: not-allowed;
          }
        }
      }
    }
    /deep/ .g-image-op-del {
      display: none;
    }
    /deep/ .annotation {
      background: transparent;
      border: 2px solid rgba(239, 33, 0, 1);
      border-radius: 50%;
    }
    /deep/.draft{
      border-radius: 50%;
    }
    /deep/.g-image-op {
      // bottom: -32px;
      top: -32px;
      left: 50%;
      transform:translate(-50%,0%);
      font-size: 13px;
      height: 32px;
      max-width: 100%;
      /deep/.g-image-op-content{
        padding:0px 5px;
      }
      /deep/.g-image-op-name{
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        white-space: nowrap;
        // text-overflow: ellipsis;
      }
      i {
        font-size: 14px;
      }
    }
    /deep/.vmr-ai-raw-image {
      height: 100% !important;
    }
    /deep/.vmr-g-image {
      height: 100% !important;
    }
    /deep/ .vmr-ai-raw-image-mask {
      height: 100% !important;
    }
  }
</style>
