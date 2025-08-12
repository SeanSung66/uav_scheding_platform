<template>
  <div
    :class="['dialog-container', {'big': operation == 'history'}]"
  >
    <el-dialog
      :visible.sync="dialogVisible"
      :modal="true"
      >
      <span class="model-title" slot="title">{{title}}</span>
      <el-form class="form-loading" ref="form" v-loading="loading">
        <el-form-item>
          <div class="img-container">
            <div class="empty-tip" v-if="!pictureList || pictureList.length == 0 || !pictureList[pictureIndex].photoUrl">
              <img src="./images/empty.png" alt="">
              <span>暂无照片</span>
            </div>
            <div v-else style="width: 100%; height: 100%">
              <!-- 展示图片 -->
              <img
                v-if="operation !== 'sign'"
                class="img-main"
                :src="`${baseUrl.split('/nest-api')[0]}${pictureList[pictureIndex].photoUrl}`"
              >
              <!-- 标记图片 -->
              <ui-marker
                v-else
                ref="aiPanel-editor"
                class="img-main"
                v-bind:readOnly="false"
                :uniqueKey="uuid"
                :ratio="16 / 9"
                :imgUrl="`${baseUrl.split('/nest-api')[0]}${pictureList[pictureIndex].photoUrl}`"
                @vmarker:onUpdated="onUpdated"
                @vmarker:onAnnoAdded="onDrawOne"
                @vmarker:onAnnoSelected="onSelect"
                @vmarker:onReady="onReady"
              ></ui-marker>
            </div>
            <div class="picture-switcher" v-if="operation == 'change' && pictureList && pictureList.length">
              <div class="switch-btn" @click="handleSwitchPicture('last')">
                <div class="left_arrow"></div>
                <span>上一张</span>
              </div>
              <span class="switch-index">第 {{pictureIndex + 1}} / {{pictureList.length}} 张</span>
              <div class="switch-btn" @click="handleSwitchPicture('next')">
                <span>下一张</span>
                <div class="right_arrow"></div>
              </div>
            </div>
          </div>
        </el-form-item>
        <el-form-item v-if="operation == 'history'">
          <div class="picture-list">
            <div
              :class="['picture-item', {'active': pictureIndex == i}]"
              v-for="(item, i) in pictureList"
              :key="i"
              @click="handleClickPicture(item, i)"
            >
              <div class="img-container-small">
                <img :src="`${baseUrl.split('/nest-api')[0]}${item.photoThumbUrl}`">
              </div>
              <span class="title">{{item.photoTime}}</span>
            </div>
          </div>
        </el-form-item>
      </el-form>
      <div v-if="operation !== 'history'" class="btn_container" slot="footer">
        <el-button @click="exitEdit">取消</el-button>
        <el-button type="primary" @click="onSubmit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { AIMarker } from "vue-picture-bd-marker";

const uuid = require("node-uuid");
export default {
  props: {
    visible: Boolean,
    pictureData: Object,
    pictureList: Array,
    problemSource: Number,
  },
  watch: {
    visible(val) {
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val) {
      if (!val) {
        this.$emit('handle-close-dialog', val);
        if (this.needUpdate) {
          this.$emit('updateBuildList', val);
        }
        this.reset();
      }
    },
    pictureData({ data, operation}) {
      console.log(data);
      this.operation = operation;
      this.title = this.titleList[operation]
    },
    pictureList(pictureList) {
      for (let i = 0; i < pictureList.length; i++) {
        if (pictureList[i].photoId == this.pictureData.data.photoId) {
          this.pictureIndex = i
        }
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      title: '',
      titleList: {
        history: '历史照片',
        change: '更改照片',
        sign: '标记照片',
      },
      operation: '',
      pictureIndex: 0,
      uuid: uuid.v1(),
      selectRenderIndex: -1, // 选中的标记的索引
      number: 0,  // 图片默认名数值
      markList: [],  // 标记列表
      needUpdate: false,
      loading: false,
    }
  },
  components: {
    "ui-marker": AIMarker,
  },
  methods: {
    reset() {
      this.pictureIndex = 0;
      this.needUpdate = false;
    },
    exitEdit() {
      this.dialogVisible = false;
    },
    onSubmit() {
      if (this.loading) return;
      this.loading = true;
      if (this.operation == 'change') {
        this.savePhotoChange();
      } else if (this.operation == 'sign') {
        this.savePhotoMarker();
      }
    },
    // 更改照片
    savePhotoChange() {
      let submitData = {
        id: this.pictureData.data.id,
        photoId: this.pictureList[this.pictureIndex].photoId,
        photoUrl: this.pictureList[this.pictureIndex].photoUrl,
        source:this.pictureData.data.source,
        dataType: this.pictureData.data.source,
        problemSource: this.problemSource
      }
      this.$post('/illegalPoint/update/illegal/point', submitData).then(res => {
        this.loading = false;
        const { code, msg } = res;
        if (code == 20000 ) {
          this.needUpdate = true;
          this.dialogVisible = false;
          this.$message.success('更改成功', 2000)
        } else {
          this.$message.error(msg)
        }
      })
    },
    // 保存标记
    savePhotoMarker() {
      let submitList = this.markList.map(item => {
        return {
          x: item.position.x,
          y: item.position.y,
          x1: item.position.x1,
          y1: item.position.y1,
          // typeId: this.pictureData.data.type,
          // type: this.pictureData.data.name,
          note: '',
        }
      });
      let submitData = {
        illegalPointId: this.pictureData.data.id,
        photoId: this.pictureList[this.pictureIndex].photoId,
        problemSource: this.problemSource,
        defectInfoEntityList: submitList,
      };
      console.log(submitData);
      this.$post('/illegalPoint/markPhoto', submitData).then(res => {
        this.loading = false;
        console.log(res);
        const { code, msg } = res;
        if (code == 20000) {
          this.needUpdate = true;
          this.dialogVisible = false;
          this.$message.success("标记成功")
        } else {
          this.$message.error(msg)
        }
      })
    },
    // 点击图片列表
    handleClickPicture(item, i) {
      console.log(item, i);
      this.pictureIndex = i
      console.log(this.pictureIndex);
    },
    // 切换上一张、下一张图片
    handleSwitchPicture(action) {
      // this.pictureIndex = -1;
      if (action == 'last') {
        this.pictureIndex = this.pictureIndex <= 0 ? this.pictureList.length - 1 : this.pictureIndex - 1
      }
      if (action == 'next') {
        this.pictureIndex = this.pictureIndex >= this.pictureList.length - 1 ? 0 : this.pictureIndex + 1
      }
    },

    // 标记图片相关
    // 生成原有标记
    onReady(){
      if(this.pictureData.data.defectInfoEntityList && this.pictureData.data.defectInfoEntityList.length){
        this.pictureData.data.defectInfoEntityList.forEach(item => {
          let x = Number(item.x.replace(/[^\d.]/g,''))
          let y = Number(item.y.replace(/[^\d.]/g,''))
          let x1 = Number(item.x1.replace(/[^\d.]/g,''))
          let y1 = Number(item.y1.replace(/[^\d.]/g,''))
          let randerList = [
            {
              tag: item.photoId,
              tagName: '',
              type: 1,
              position: {
                x: item.x,
                y: item.y,
                x1: Math.abs(x1 - x) < 1 ? `${x1 + 1}%` : item.x1,   // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
                y1: Math.abs(y1 - y) < 1 ? `${y1 + 1}%` : item.y1,  // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
              },
              uuid: item.photoId,  
              typeId: item.typeId,
              note: item.note,
            },
          ];
          this.randerMark(randerList);
        })
      }
    },
    //渲染生成
    randerMark(list) {
      this.$refs["aiPanel-editor"].getMarker().renderData(list);
      let select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
      if(select){
        select.children[1].innerHTML = list[0].tagName;
        this.selectRenderIndex = this.markList.length - 1;
        this.addTitle(this.selectRenderIndex)
      }
    },
    addTitle(i){
      let selectid = document.getElementsByClassName("annotation");
      selectid[i].getElementsByClassName('g-image-op')[0].setAttribute('title',this.markList[i].tagName)
    },
    //当标注框位置或者标框属性发生改动时回调，参数为data【标注数据】,uniqueKey
    onUpdated(updatedList) {
      let markDom = document.getElementsByClassName("annotation"); // 标记的dom
      console.log(markDom);
      for (let i = 0; i < updatedList.length; i++) {
        if (markDom[i] && this.markList[i]) {
          if (this.markList[i].uuid == markDom[i].dataset.uuid) {
            let position = {x:markDom[i].style.left,x1:`${Number(markDom[i].style.left.replace(/%/g, "")) +
                Number(markDom[i].style.width.replace(/%/g, ""))}%`,y:markDom[i].style.top,y1:`${Number(markDom[i].style.top.replace(/%/g, "")) +
                Number(markDom[i].style.height.replace(/%/g, ""))}%`}
            let x = Number((position.x).split("%")[0]);
            let y = Number((position.y).split("%")[0]);
            let markWidth = markDom[i].clientWidth;
            // let imgDomHeight = document.getElementsByClassName("vmr-ai-panel")[0].offsetHeight;
            let imgDomWidth = document.getElementsByClassName("vmr-ai-panel")[0].offsetWidth;
            if(y < 0.5){  // 如果标记离顶部不到0.5%，则定义为0.5%(强行修复插件bug)
              position.y = "0.5%"
              markDom[i].style.top = position.y
              this.$refs["aiPanel-editor"].getMarker().setTag({
                ...updatedList[i],
                position
              });
            }
            // if(y * imgDomHeight/100 < 32){
            //   this.$nextTick(()=>{
            //     markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "-32px"
            //     markDom[i].getElementsByClassName("g-image-op")[0].style.top = "auto"
            //   })
            // } else {
            //   markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "auto"
            //   markDom[i].getElementsByClassName("g-image-op")[0].style.top = "-32px"
            // }

            // 当删除标记按钮超出显示范围时，将按钮移到左侧显示
            if (imgDomWidth * (1 - x / 100) - markWidth < 20) {
              this.$nextTick(() => {
                markDom[i].getElementsByClassName("g-image-op")[0].style.left = "-18px"
                markDom[i].getElementsByClassName("g-image-op")[0].style.right = "auto"
              })
            } else {
              markDom[i].getElementsByClassName("g-image-op")[0].style.left = "auto"
              markDom[i].getElementsByClassName("g-image-op")[0].style.right = "-18px"
            }
            this.markList[i].position = position;
          }
        }
      }
      // console.log(this.markerList);
    },
    // 当画完一个标注框时回调，参数为data【标注数据】, uniqueKey
    onDrawOne() {
      this.number++;
      // 修改标记tag
      // this.$refs["aiPanel-editor"].getMarker().setTag({
      //   tagName: "标记_" + this.number,
      //   tag: this.uuid,
      //   typeId: undefined
      // });
      this.markList = this.$refs["aiPanel-editor"].getMarker().getData();
      this.selectRenderIndex = this.markList.length - 1;
    },
    // 当选中图片上的标注框时回调，参数为data【标注数据】, uniqueKey
    onSelect() {
      let selectid = document.getElementsByClassName("selected")[0].dataset.uuid;
      this.markList.forEach((item, index)=>{
        if(item.uuid == selectid){
          this.selectRenderIndex = index
        }
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.dialog-container {
  &.big {
    /deep/.el-dialog{
      width: 13.6rem !important;
    }
  }
}
.el-dialog__wrapper {
  margin-top: 0.64rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
/deep/.el-dialog{
  width: 12rem !important;
  margin-top: 0 !important;
  .el-dialog__body {
    padding: 0.02rem 0;
    .el-form {
      display: flex;
      .el-form-item {
        margin: 0;
        z-index: 999;
      }
    }
  }
}
.img-container {
  width: 11.92rem;
  height: 6.7rem;
  // background: #545454;
  display: flex;
  align-items: center;
  justify-content: center;
  @include borderSolid(1px, "op1MainColor");
  .empty-tip {
    display: flex;
    flex-direction: column;
    color: rgba(255, 255, 255, 0.4);
    font-size: 14px;
    text-align: center;
    user-select: none;
    img {
      margin-bottom: 0.16rem;
    }
  }
  .img-main {
    width: 100%;
    height: 100%;
    transition: all .2s;
  }
  .picture-switcher {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 0.4rem;
    display: flex;
    align-items: center;
    font-size: 0.14rem;
    line-height: 0.22rem;
    background: linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.4) 0%,
      rgba(0, 0, 0, 0) 100%
    );
    justify-content: center;
    .switch-btn {
      display: flex;
      align-items: center;
      // color: #1cc1ff;
      @include fontColor("mainColor");
      cursor: pointer;
      user-select: none;
      .arrow {
        width: 0.06rem;
        height: 0.06rem;
        margin: 0.1rem;
        border-top: 1px solid;
        border-right: 1px solid;
        @include borderColor('mainColor')
      }
      .left_arrow {
        @extend .arrow;
        transform: rotate(-135deg);
      }
      .right_arrow {
        @extend .arrow;
        transform: rotate(45deg);
      }
    }
    .switch-index {
      width: 1.58rem;
      color: #fff;
      text-align: center;
    }
  }
}
.picture-list {
  width: 1.6rem;
  height: 6.7rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: auto;
  @include borderSolid(1px, "op1MainColor");
  .picture-item {
    width: 1.36rem;
    height: 1.01rem;
    padding: 0.04rem 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    align-items: center;
    cursor: pointer;
    transition: all linear 0.1s;
    user-select: none;
    &.active {
      // background: rgba(28, 193, 255, 0.2);
      // border: 1px solid rgba(28, 193, 255, 0.4);
      @include borderSolid(1px, "op4MainColor");
      @include backgroundColor("op2MainColor");
    }
    .img-container-small {
      width: 1.28rem;
      height: 0.72rem;
      background: #fff;
      border: 1px solid #707070;
      img {
        width: 100%;
        height: 100%;
        object-fit: fill;
      }
    }
    .title {
      font-size: 0.12rem;
      line-height: 0.15rem;
      margin-top: 0.06rem;
      text-align: center;
      color: #fff;
    }
  }
}

/deep/.g-image-op {
  top: 4px !important;
  right: -18px;
  // transform: translate(-50%,0%);
  font-size: 13px;
  width: 16px;
  height: 16px;
  // max-width: 100%;
  // transform: none;
  // border-radius: 50%;
  .g-image-op-content {
    // padding: 0px 5px;
    width: 100%;
    height: 100%;
    padding: 0;
    display: flex;
    align-items: center;
    // border-radius: 50%;
  }
  .g-image-op-name {
    display: none;
    // display: inline-block;
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .g-image-op-del {
    width: 100%;
    font-size: 16px;
    text-align: center;
  }
}
/deep/.annotation {
  background: transparent;
  border: 2px solid rgba(239, 32, 0, 0.8);
}
/deep/.vmr-ai-panel {
  height: 100% !important;
}
/deep/.vmr-ai-raw-image {
  height: 100% !important;
  width: 100% !important;
}
/deep/.vmr-g-image {
  height: 100% !important;
  background: rgba(5, 29, 40, 0.8);
}
/deep/.vmr-ai-raw-image-mask {
  height: 100% !important;
}
.form-loading {

  /deep/.el-loading-mask {
    background: rgba(0, 0, 0, 0.6);
    .el-loading-spinner .path {
      @include setColor('stroke', "mainColor")
      // @include setStrokeColor("mainColor")
      // stroke:aqua;
    }
  }
}
</style>