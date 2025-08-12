<template>
  <div 
    class="cpop" 
    v-if="isShow"
    v-bind:style="{ left, top }"
  >
    <div class="cpop-content">
      <div class="cpop-title">
        <span>{{popdata.name}}</span>
        <div class="cpop-close" @click="close">x</div>
      </div>
        <!-- <slot></slot> -->
      <div class="content-item">面积：{{`${popdata.area ? popdata.area.toFixed(2)+"平方米" : "暂无"}`}}</div>
      <div class="content-item">坐标：{{`${popdata.longitude.toFixed(6)},${popdata.latitude.toFixed(6)}`}}</div>
      <div class="content-item">备注：{{`${popdata.note || "暂无"}`}}</div>
      <img
        class="img"
        v-if="popdata.photoUrl"
        :src="`${picPreSrc}/${popdata.photoUrl}`" 
        @click="showBigPic"
      />
      <div v-else class="content-item">暂无图片</div>
    </div>
    <!-- 查看大图 -->
    <!-- <div id="images" v-viewer v-show="false">
      <img
        v-for="(item, index) in list_pic_url"
        :key="index"
        :src="item.url"
        alt=""
      />
    </div> -->
  </div>
</template>

<script>
const { Cartesian3, Cartesian2 } = Cesium;
const cdefined = Cesium.defined;
export default {
  name: "universialCesiumPopup",
  data() {
    return {
      //
      isShow: true,
      left: 0,
      top: 0,
      picPreSrc: "",
      list_pic_url: [],
    }
  },
  props: {
    popdata: {
      type: Object,
    },
    popid: {
      type: Number
    },
    
  },
  // computed: {
  //   list_pic_url() {
  //     return [`${this.picPreSrc}/${this.popdata.photoUrl}`];
  //   }
  // },
  watch: {
    popid: function(newVal, oldVal) {
      //
      if(newVal !== oldVal) {
        console.log("first init", this.popdata);
        this.movePopup();
      }
    }
  },
  mounted(){
    // console.log("init cpop");
    this.picPreSrc = this.baseUrl.split("/nest")[0];
    if (this.baseUrl === "/nest-api/") {
      this.picPreSrc = `http://${location.host}`;
    }
    this.movePopup();
    //
  },
  methods: {
    movePopup() {
      if (!window.viewerR) {
        console.log("earth has not init!");
        return;
      }
      const { scene } = window.viewerR,
        { longitude, latitude, height } = this.popdata;
      const postRenderCall = scene.postRender.addEventListener(()=>{
        //
        let scratch = new Cartesian2(), p = Cartesian3.fromDegrees(longitude, latitude, height);
        if (longitude < latitude) {
          p = Cartesian3.fromDegrees(latitude, longitude, height);
        }
        const canvasPosition = scene.cartesianToCanvasCoordinates(p, scratch);
        if (cdefined(canvasPosition)) {
          // console.log("canvasPosition", canvasPosition);
          this.left = parseFloat(canvasPosition.x) + 'px';
          this.top =  parseFloat(canvasPosition.y) + 'px';
          // if(that.isBackHide){
          //   let j = camera.position, n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
          //   if (!(n += 1 * scene.globe.ellipsoid.maximumRadius, Cartesian3.distance(j, p) > n)) {
          //     container[i].showPop = true;
          //   } else {
          //     container[i].showPop = false;
          //   }
          // }
        }
      });
    },
    close() {
      this.$emit("cpop-close");
    },
    //双击放大查看原图
    showBigPic(i = 0) {
      this.$emit("showBigPic", `${this.picPreSrc}/${this.popdata.photoUrl}`, i);
      // this.list_pic_url = [{ url: `${this.picPreSrc}/${this.popdata.photoUrl}` }];
      // const viewer = this.$el.querySelector("#images").$viewer;
      // viewer.index = i;
      // viewer.show();
      // document.querySelector(".viewer-container").style = "z-index:999999";
    },
  }
};
</script>

<style lang="scss" scoped>
.cpop {
  width: 3rem;
  z-index: 1;
  position: absolute;
  background: rgba(0, 0, 0, 0.8);
  transform: translate(-50%, calc(-100% - .4rem));
  .cpop-content {
    padding: .1rem;
    color: #fff;
    .img {
      cursor: pointer;
      width: 100%;
    }
  }
  .cpop-title {
    height: .3rem;
    line-height: .3rem;
    width: 100%;
    font-size: .16rem;
    text-align: left;
    // margin-top: .1rem;
    .cpop-close {
      // background: #ff0;
      width: .3rem;
      height: .3rem;
      color: #fff;
      position: absolute;
      right: 0;
      top: .03rem;
      cursor: pointer;
      text-align: center;
      &:hover {
        @include fontColor("mainColor");
      }
    }
  }
  .content-item {
    text-align: left;
    font-size: .13rem;
    margin: .1rem 0;
    // overflow: hidden;
  }
}
</style>


