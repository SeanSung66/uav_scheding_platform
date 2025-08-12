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
          {{ item.defectInfoEntityList.length }}个问题
        </div>
        <div class="pic-img-div" v-if="!chooseModel">
          <img :src="pic + item.thumbnailUrlVisible" alt="" @click="showBigImg(item, 'odd')"/>
          <img :src="getImgUrl(item)" alt="" @click="showBigImg(item)"/>
        </div>
        <div 
          v-else
          @click="changeChoose(item, index)"
          :class="{ 'div-boder': item.choosed }"
        >
          <div class="pic-img-div">
            <img :src="pic + item.thumbnailUrlVisible" alt="" />
            <img :src="getImgUrl(item)" alt="" />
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
      }
    },
    data(){
      return {
        pic: `http://${this.wsBaseUrl}`,
        showBigImgList: [], // 放大的照片列表
      }
    },
    computed:{  
      // 获取红外图片地址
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
      showBigImg(item, type){
        this.showBigImgList = []
        let index = 0
        this.picList.forEach((pItem, pIndex) => {
          if(pItem.photoId === item.photoId) {
            index = pIndex
          }
          this.showBigImgList.push({
            thumbnail: this.pic + pItem.photoUrlVisible,
            source: this.pic + pItem.photoUrlVisible,
          })
          this.showBigImgList.push({
            thumbnail: this.getImgUrl(pItem),
            source: this.getImgUrl(pItem, true)
          })
        })
        // odd为两张照片中的单数张
        index = type === 'odd' ? index * 2 : index * 2 + 1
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
      width: 4.8rem;
      height: 2.2rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-around;
      margin-bottom: .05rem;
      cursor: pointer;
      .pic-img {
        position: relative;
        width: 100%;
        height: 1.8rem;
        overflow: hidden;
        .pic-img-div{
          height: 1.8rem;
          display: flex;
          justify-content: center;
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
          left: 0;
          width: 100%;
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
            margin-bottom: 0;
          }
        }
        img {
          height: 100%;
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
    .div-boder {
      @include borderSolid(2px, "mainColor");
    }
    .div-boder::after {
      content: " ";
      position: absolute;
      bottom: 0;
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