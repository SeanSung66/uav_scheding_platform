<template>
  <div class="posterizeTimePhoto" @click.stop="cancelHandelEdit">
    <div class="title">
      <i class="el-icon-arrow-left" @click="back"></i>
      <span class="txt" @click="back">抽帧照片</span>
    </div>
    <div class="photo-content">
      <div class="btn-wrap">
        <el-button
          type="primary"
          @click="setVideoPosterizeTime"
        >视频抽帧
        </el-button>
        <el-button
          type="primary"
          v-if="photoList.length"
          @click.stop="opeartionMore"
          >{{choosePhoto ? '退出批量操作' : '批量操作'}}
        </el-button>
        <template v-if="choosePhoto">
          <el-button
            type="primary"
            @click.stop="chooseAll(true)"
          >全选
          </el-button>
          <template v-if="choosePhotoList.length">
            <el-button
              type="primary"
              @click.stop="delPhoto(0)"
            >删除
            </el-button>
            <el-button
              type="primary"
              @click.stop="showPushAnalyse"
            >推送分析
            </el-button>
            <el-button
              type="primary"
              @click.stop="download(0)"
            >下载
            </el-button>
          </template>
        </template>
        <div class="chooseItem" v-if="choosePhotoList.length">
          <span class="chooseNum">已选 {{choosePhotoList.length}} 张照片</span>
          <span class="cancelChoose" @click="chooseAll(false)">取消选择</span>
        </div>
      </div>
      <div class="photo-list-wrap" :style="{ height: choosePhotoList.length ? 'calc(100% - 1.4rem)' : 'calc(100% - 1rem)' }">
        <ul class="photo-list">
          <li 
            class="photo-list-item"
            v-for="(date, index) in photoList"
          >
            <div class="photo-name" @click="showHiddenRecordsList(index)">
              <div class="photo-name-left">
                <i :class="date.show ? 'el-icon-arrow-down' :'el-icon-arrow-right'" class="icon"></i>
                <el-checkbox v-model="date.choosed" v-if="choosePhoto" @change="checkedDate(date, index)"></el-checkbox>
                <i class="el-icon-picture-outline"></i>
                {{curTag.name}}_{{curMissionName}}-{{date.extractTime}}_{{date.spaceTime}}秒/帧 {{date.list.length}}张
              </div>
              <i class="el-icon-more icon" @click.stop="handelEdit(index)"></i>
              <div
                class="edit"
                v-if="currentDateIndex === index"
              >
                <span class="txt" @click.stop="download(1, index)">打包下载</span>
                <span class="txt" @click.stop="delPhoto(1, index)">删除本组照片</span>
                <!-- <span @click.stop="">删除</span> -->
              </div>
            </div>
            <div class="photo-wrap" v-show="date.show">
              <template v-if="choosePhoto">
                <img 
                  class="img" 
                  v-for="(photo, photoIndex) in date.list"
                  @click="changeChoosePhoto(index, photoIndex)"
                  :class="{ 'choosed': photo.choosed }" 
                  :src="pic + photo.thumbnailUrl"
                />
              </template>
              <template v-else>
                <img 
                  class="img" 
                  v-for="(photo, photoIndex) in date.list"
                  @click="showAllPic(date.list, photoIndex)"
                  :src="pic + photo.thumbnailUrl"
                />
              </template>
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
              <img class="noImg" src="" />
            </div>
          </li>
        </ul>
      </div>
    </div>
    <!-- 查看图片 -->
    <div id="images" v-viewer v-show="false">
      <img
        v-for="(item, index) in bigPhotoList"
        :key="index"
        :src="item.photoUrl"
        alt=""
      />
    </div>
    <PushAnalyse
      v-if="isShowPushAnalyse"
      :isShowPushAnalyse.sync="isShowPushAnalyse"
      :nestId="nestDroneInfo.id"
      :chooseList="choosePhotoList.map((item)=>{return {id: item}})"
      :tagId="curTag.id"
      :unitId="unitId"
      :typeActive="typeActive"
    >
    </PushAnalyse>
  </div>
</template>

<script>
import PushAnalyse from "../pushAnalyse"
import {mapGetters} from "vuex"
export default {
  props: {
    isShowPosterizePhoto: {
      default: false,
      type: Boolean
    },
    nestDroneInfo: {
      type: Object,
      default: function() {
        return {};
      }
    },
    curMissionName: {
      type: String,
      default: ""
    },
    curTag: {
      type: Object,
      default: function() {
        return {};
      }
    },
    videoData: {
      type: Object,
      default: function() {
        return {};
      }
    },
    currentMissionRecord: {
      type: Object,
      default: function() {
        return {};
      }
    },
    unitId: {
      type: Number,
      default: -1
    },
    typeActive: {
      type: Number,
      default: -1
    },
  },
  data() {
    return {
      currentDateIndex: -1, // 当前显示编辑的日期
      choosePhoto: false, // 是否是批量操作
      choosePhotoList: [],  // 选中的照片
      photoList: [], // 照片列表
      bigPhotoList: [], // 放大图片列表
      isShowPushAnalyse: false,  // 是否展开推送分析
      pic: `http://${this.wsBaseUrl}`,
    }
  },
  computed: {
    ...mapGetters(["posterizeList"]),
  },
  watch: {
    posterizeList: {
      handler: function(newList, oldList) {
        newList.forEach((item) => {
          if(item.id === this.videoData.id) {
            if(item.state === 0) {
              let index = this.posterizingList.indexOf(item.extractTime)
              index === -1 && this.posterizingList.push(item.extractTime)
            } else if(item.state === 1) {
              let index = this.posterizingList.indexOf(item.extractTime)
              if(index !== -1) {
                this.posterizingList.splice(index, 1)
                this.getPhotoList()
              }
            }
          }
        })
      },
      deep: true,
    },
  },
  created() {
    this.posterizingList = []
  },
  mounted() {
    this.getPhotoList()
  },
  methods:{
    // 获取照片列表
    getPhotoList() {
      this.choosePhoto = false
      this.choosePhotoList = []
      this.$get("/missionVideoPhoto/getPhotos", {
        missionRecordsId: this.currentMissionRecord.missionRecordsId
      }). then((res) => {
        if(res.code === 20000){
          let list = []
          if(this.photoList.length) {
            // 保留原本的展示属性
            res.param.list.forEach((newItem, newIndex) => {
              for (let i = 0;i < this.photoList.length; i++) {
                if(newItem.extractTime === this.photoList[i].extractTime) {
                  list.push({
                    show: this.photoList[i].show,
                    ...newItem
                  })
                  break
                } else if(newItem.extractTime !== this.photoList[i].extractTime && i === this.photoList.length - 1) {
                  list.push({
                    ...newItem,
                  })
                }
              }
            });
          } else {
            list = res.param.list
          }
          this.photoList = list
        } else {
          this.photoList = []
          this.$message({
            type: "warning",
            message: res.msg,
          });
        }
      })
    },
    // 点击三个点
    handelEdit(index) {
      this.currentDateIndex = index
    },
    // 取消显示编辑框
    cancelHandelEdit() {
      this.currentDateIndex = -1
    },
    // 不看抽帧照片
    back() {
      this.$emit("update:isShowPosterizePhoto", false)
    },
    // 批量操作
    opeartionMore() {
      this.choosePhoto = !this.choosePhoto
      this.choosePhotoList = []
    },
    // 设置视频抽帧
    setVideoPosterizeTime() {
      this.$emit("setVideoPosterizeTime")
    },
    // 下载
    /*
      type => 1 删除本组照片
      type => 0 删除选中照片
    */
    download(type, index) {
      let downloadIdList = []
      if(type === 1) {
        downloadIdList = this.photoList[index].list.map((photo) => {
          return photo.id
        })
      } else {
        downloadIdList = this.choosePhotoList
      }
      window.location.href = localStorage.getItem('photoPrefix') + `/missionVideoPhoto/downloadPic?ids=${downloadIdList.join(",")}`;
      this.cancelHandelEdit()
    },
    // 推送分析
    showPushAnalyse() {
      this.isShowPushAnalyse = true;
    },
    // 点击时间选择
    checkedDate(date, index) {
      this.photoList = this.photoList.map((item, index) => {
        return {
          ...item,
          choosed: item.extractTime === date.extractTime ? date.choosed : item.choosed
        }
      })
      date.list.forEach((photo, photoIndex) => {
        this.changeChoosePhoto(index, photoIndex, date.choosed)
      })
    },
    // 点击图片
    /*
     choosed是判断是不是有规定的选中值，eg：全选为true、全部不选为false
     choosed=3只是为了方便判断没有值就本身的choosed取反
    */
    changeChoosePhoto(index, photoIndex, choosed = 3) {
      this.photoList = this.photoList.map((item, itemIndex) => {
        if(itemIndex === index) {
          let newItem = item.list.map((photo, photoItemIndex) => {
            if(photoIndex === photoItemIndex) {
              let choosePhotoIndex = this.choosePhotoList.indexOf(photo.id)
              let choosedStatus = choosed === 3 ? !photo.choosed : choosed
              if(choosedStatus) {
                // 选中状态
                choosePhotoIndex === -1 && this.choosePhotoList.push(photo.id)
              } else {
                // 非选中状态
                choosePhotoIndex !== -1 && this.choosePhotoList.splice(choosePhotoIndex, 1)
              }
              return {
                ...photo,
                choosed: choosedStatus
              }
            } else {
              return photo
            }
          })
          return {
            ...item,
            choosed: newItem.every((photo) => {return photo.choosed}),
            list: newItem
          }
        } else {
          return item
        }
      })
    },
    // 展示隐藏架次列表
    showHiddenRecordsList(index) {
      this.photoList = this.photoList.map((item, dateIndex) => {
        return {
          ...item,
          show: dateIndex === index ? !item.show : item.show
        }
      })
    },
    // 全选
    chooseAll(val) {
      this.photoList.forEach((item, index) => {
        this.checkedDate({
          ...item,
          choosed: val
        }, index)
      })
    },
    // 删除照片
    /*
      type => 1 删除本组照片
      type => 0 删除选中照片
    */
    delPhoto(type, dateIndex) {
      let delIdList = []
      if(type === 1) {
        delIdList = this.photoList[dateIndex].list.map((photo) => {
          return photo.id
        })
      } else {
        delIdList = this.choosePhotoList
      }
      this.$confirm("此操作将永久删除该组照片, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        const { code, msg } = await this.$post("/missionVideoPhoto/del", delIdList);
        if (code === 20000) {
          this.$message.success("删除成功");
          this.cancelHandelEdit()
          this.getPhotoList()
        } else {
          this.$message.error(msg);
        }
      });
    },
    //点击放大查看原图
    showAllPic(list, i) {
      this.bigPhotoList = list
      this.$nextTick(() => {
        const viewer = this.$el.querySelector("#images").$viewer;
        viewer.index = i;
        viewer.show();
      })
    },
  }, 
  components: {
    PushAnalyse
  }
}
</script>

<style lang="scss" scoped>
  .posterizeTimePhoto {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 2;
    .title {
      height: 0.38rem;
      line-height: 0.38rem;
      padding: 0 0.16rem;
      @include backgroundColor("op04MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
      color: #fff;
      [class*="el-icon"] {
        cursor: pointer;
        @include fontColor("mainColor");
      }
      .txt {
        cursor: pointer;
      }
    }
    /deep/.el-button {
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op2MainColor");
      @include fontColor("mainColor");
    }
    .photo-content {
      padding: .16rem;
      height: calc(100% - .38rem);
      .btn-wrap {
        [class*="el-icon"] {
          margin-right: .16rem;
        }
        .chooseItem{
          @include backgroundColor("op1MainColor");
          padding: .07rem .08rem;
          margin-top: .16rem;
          display: flex;
          justify-content: flex-start;
          color: #fff;
          .cancelChoose{
            @include fontColor("mainColor");
            cursor: pointer;
            margin-left: .16rem;

          }
        }
      }
      .photo-list-wrap{
        overflow-y: auto;
        margin-top: .16rem;
        &::-webkit-scrollbar {
          /*滚动条整体样式*/
          display: none;
          width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
          height: 5px;
        }
        &::-webkit-scrollbar-thumb {
          /*滚动条里面小方块*/
          border-radius: 10px;
          background: rgba(90, 129, 139, 0.4);
        }
        &::-webkit-scrollbar-track {
          /*滚动条里面轨道*/
          opacity: 0.6;
        }
        .photo-list {
          padding-bottom: .08rem;
          .photo-list-item {
            margin-bottom: .16rem;
            &:last-child {
              margin-bottom: 0;
            }
            .icon {
              @include fontColor("mainColor");
            }
            .photo-name {
              display: flex;
              justify-content: space-between;
              padding: .06rem .08rem;
              position: relative;
              @include borderSolid(1px, "op4MainColor");
              cursor: pointer;
              .photo-name-left {
                [class*="el-icon"] {
                  margin-right: .05rem;
                  font-size: .14rem;
                }
                /deep/ .el-checkbox {
                  margin-right: .1rem;
                  color: #fff;
                }
                /deep/ .el-checkbox__inner {
                  @include borderColor("mainColor");
                  background: none;
                  &::after {
                    @include borderColor("mainColor");
                  }
                }
                /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
                  @include fontColor("mainColor");
                }
              }
              .edit {
                position: absolute;
                top: 0.25rem;
                right: 0;
                display: flex;
                flex-wrap: wrap;
                width: 1.2rem;
                background-color: #000;
                z-index: 300;
                .txt {
                  line-height: .32rem;
                  height: .32rem;
                  display: inline-block;
                  width: 100%;
                  text-align: center;
                  cursor: pointer;
                  &:hover {
                    @include fontColor("mainColor");
                  }
                }
              }
            }
            .photo-wrap {
              display: flex;
              justify-content: space-between;
              flex-wrap: wrap;
              margin-top: .16rem;
              .img {
                width: 2.16rem;
                height: 1.62rem;
                margin-bottom: .16rem;
                // height: 2.27rem;
                position: relative;
                border: 2px solid transparent;
                &.choosed {
                  @include borderSolid(2px, "mainColor");
                }
              }
              .noImg {
                width: 2.16rem;
                height: 0;
              }
            }
          }
        }
      }
    }
  }
</style>
