<template>
  <div class="pic-list">
    <div class="pic" v-for="(item, index) in picList" :key="index">
      <div class="pic-img">
        <div
          class="has-defects"
          v-if="
            item.defectInfoEntityList && item.defectInfoEntityList.length
          "
        >
        </div>
        <div v-if="!chooseModel" class="info-wrap" style="height:100%">
          <img :src="getImgUrl(item)" alt="" @click="showBigImg(index)" />
          <div class="photo-info">
            <div>
              {{ item.photoTime }}
            </div>
            <div
              :class="{
                blue: item.problemStatus == 3,
                red: item.problemStatus == 2,
                green: item.problemStatus == 1,
              }"
            >
              {{!item.problemStatus?'未识别':item.problemStatus==1?'无问题':item.problemStatus==2?'有问题':item.problemStatus==3?'已解决':''}}
            </div>
          </div>
        </div>
        <div 
          v-else
          @click="changeChoose(item, index)"
          class="info-wrap"
        >
          <img :src="getImgUrl(item)" :class="{ 'div-boder': chooseList.map((cItem) => cItem.photoId).includes(item.photoId) }" alt="" />
          <div class="photo-info">
            <div>
              {{ item.photoTime }}
            </div>
            <div
              :class="{
                blue: item.problemStatus == 3,
                red: item.problemStatus == 2,
                green: item.problemStatus == 1,
              }"
            >
              {{!item.problemStatus?'未识别':item.problemStatus==1?'无问题':item.problemStatus==2?'有问题':item.problemStatus==3?'已解决':''}}
            </div>
          </div>
        </div>
        <div class="to-tag" @click="setMark(item)">标记问题</div>
      </div>
      <div class="pic-name" :title="item.photoName.split('.')[0]">
        {{ item.photoName.split(".")[0] }}
      </div>
    </div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <div class="pic" :style="{ height: '0px' }"></div>
    <!-- 查看图片 -->
    <div id="images" v-viewer="{url: 'data-src'}" v-show="false">
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item.thumbnail"
        :data-src="item.source"
        alt=""
      />
    </div>
  </div>
</template>

<script>
  export default {
    props:{
      picList: {
        type: Array,
        default: () => [],
      },
      chooseModel: {
        type: Boolean,
        default: false
      },
      chooseList: {
        type: Array,
        default: () => [],
      }
    },
    data(){
      return {
        pic: `http://${this.wsBaseUrl}`,
        showBigImgList: [], // 放大的照片列表
      }
    },
    computed:{
      // 获取图片地址
      getImgUrl(item, ori){
        return function(item, ori){
          // return item.problemUrl ? this.pic + item.problemUrl : ori ? this.pic + item.photoUrl : this.pic + item.photoThumbUrl
          if(ori) {  // 返回原图
            return item.problemUrl ? this.pic + item.problemUrl : this.pic + item.photoUrl
          } else {
            return item.problemThumbUrl ? this.pic + item.problemThumbUrl : this.pic + item.photoThumbUrl
          }
        }
      },
    },
    methods:{
      // 点击放大原图
      showBigImg(index){
        this.showBigImgList = this.picList.map(pItem => {
          return {
            thumbnail: this.getImgUrl(pItem),
            source: this.getImgUrl(pItem, true)
          }
        })
        const viewer = this.$el.querySelector("#images").$viewer
        viewer.index = index;
        viewer.show()
      },
      setMark(item){
        this.$emit("setMark", item)
      },
      changeChoose(item, index){
        this.$emit("changeChoose", item, index)
      }
    }
  }
</script>

<style lang="scss" scoped>
  .pic-list {
    // height: calc(100% - 0.4rem);
    // margin-top: 1%;
    // height: 96%;
    flex: 1;
    height: 0;
    overflow: auto;
    padding: 0rem 0.22rem 0 0.22rem;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-content: flex-start;
    flex-wrap: wrap;
    margin-bottom: .1rem;
    .pic {
      width: 2.4rem;
      height: 1.65rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-around;
      margin-bottom: .05rem;
      cursor: pointer;
      box-sizing: border-box;
      .pic-img {
        position: relative;
        width: 100%;
        height: calc(100% - .32rem);
        overflow: hidden;
        box-sizing: border-box;
        .photo-info {
          position: absolute;
          top: 0.07rem;
          width: 100%;
          left: 0.04rem;
          font-size: 0.14rem;
          display: flex;
          justify-content: space-between;
          font-family: Microsoft YaHei;
          font-weight: 400;
          align-items: center;
          color: #ffffff;
          text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.6);
          .blue {
          color: #3AC932;
          }
          .red {
            color: #f80000;
          }
          .green{
            @include fontColor("op6MainColor");
          }
          div:nth-child(2) {
            padding: 0.03rem 0.02rem;
            white-space: nowrap;
            background: rgba(0, 0, 0, 0.8);
            margin-right: 0.1rem;
          }
        }
        .has-defects {
          position: absolute;
          top: 0.05rem;
          right: 0.05rem;
          font-size: 0.14rem;
          color: #f80000;
          padding: 0.02rem 0.04rem;
          background: rgba(0, 0, 0, 0.8);
        }
        .to-tag {
          position: absolute;
          bottom: 0;
          left: 2px;
          width: calc(100% - 4px);
          height: 0.32rem;
          line-height: 0.32rem;
          margin-bottom: -0.32rem;
          text-align: center;
          @include fontColor("mainColor");
          background: rgba(0, 0, 0, 0.6);
          transition: all 0.2s;
        }
        &:hover {
          .to-tag {
            margin-bottom: 2px;
          }
        }
        img {
          height: 100%;
          box-sizing: border-box;
          width: 100%;
          border: 2px solid rgba(0,0,0,0);
        }
      }
      .pic-name {
        width: 100%;
        text-align: center;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    .info-wrap {
      position: relative;
      height: 100%;
      box-sizing: border-box;
      width: 100%;
    }
    .div-boder {
      @include borderSolid(2px, "mainColor", important);
    }
    .div-boder::after {
      content: " ";
      position: absolute;
      bottom: 4px;
      right: 0;
      display: block;
      height: 0.24rem;
      width: 0.24rem;
      @include bgUrl("../../../../image/", "/gougou.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
    }
  }
</style>