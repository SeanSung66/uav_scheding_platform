<template>
  <div class="control">
    <div class="btn-box" v-if="false">
      <img class="box_left" :src="require('../images/'+$store.state.themes+'/earth_bottom_left.png')" alt="" />
      <img class="box_right" :src="require('../images/'+$store.state.themes+'/earth_bottom_right.png')" alt="" />
      <div class="controlContent">
        <!-- <div class="flyBtn btnBorderCom">
          <img src="../images/icon_range.svg" alt="" />
          测距
        </div>
        <div class="flyBtn btnBorderCom ">
          <img src="../images/icon_area.svg" alt="" />
          面积
        </div> -->
        <div class="changeBtn btnBorderCom" >
          <span :class="{'checked':is3D==false}" @click="changeSceneMode">2D</span>
          <span @click="changeSceneMode" :class="{'checked':is3D==true}">3D</span>
        </div>
        <div class="earthBtn btnBorderCom" @click="layer_cg=!layer_cg">
          <img :src="require('../images/'+$store.state.themes+'/map.svg')" alt="" />
          地图
          <transition name="fade">
            <div class="change-lays" v-show="layer_cg == true">
              <div
                v-for="(item, i) in MapConfig.mapList"
                :key="i"
                :class="{ active: mapActive == i }"
                @click="changeMap(item, i)"
              >
                {{ item.name }}
              </div>
            </div>
          </transition>
        </div>
        <!-- <div class="layerBtn btnBorderCom" @click="changeLayer">
          <img src="../images/layer.svg" alt="" />
          图层
        </div> -->
      </div>
    </div>
    <div class="jump-to">
      <img :src="require('../images/'+$store.state.themes+'/entrance_arrow.png')" alt="" />
      <span @click="jumpTo">进入数据管理</span>
    </div>
  </div>
</template>

<script>
export default {
  props:{
    // industryList:{
    //   default:[],
    //   type:Array
    // },
    typeActive: {
      default: 0,
      type: Number
    },
    selectTypeName:{
      default:"",
      type:String
    }
  },
  data() {
    return {
      btnList: [],
      jump: "all",
      MapConfig: {
        defaultSrc: 0,
        defaultType: "satellite", //"street", //
        maximumLevel: 18,
        mapList: [
          {
            name: "天地图",
            url:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            satellite:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            subdomains: "",
          },
          {
            name: "openStreet地图",
            url:
              "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
            subdomains: "0123",
          },
          {
            name: "夜间地图",
            url:
              "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
            subdomains: "1234",
          },
        ],
        orginMap: {
          mapUrl:
            "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          mapSubdomains: "0123",
          lableUrl:
            "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          lableSubdomains: "01234567",
        },
      },
      is3D: true,
      layer_cg: false,
      mapActive: 0
    };
  },
  mounted() {
  },
  methods: {
    // 跳转到
    jumpTo() {
      this.$cancel()
      this.$router.push({ 
        name: "dataManage",
        params:{
          typeActive: this.typeActive,
        }
      });
    },
    // changeLayer() {
    //   this.layerStatus = !this.layerStatus;
    // },
    changeMap(item, i) {
      this.mapActive = i;
      this.$emit("changeMap", this.MapConfig, i, 0)
    },
    changeSceneMode() {
      this.is3D = !this.is3D;
      this.$emit("changeSceneMode", this.is3D)
    },
  },
};
</script>

<style lang="scss" scoped>
.control {
  width: 100%;
  height: 0.76rem;
  position: relative;
  font-size: .14rem;
  box-sizing: border-box;
  .jump-to {
    width: 3.2rem;
    height: 0.4rem;
    @include bgUrl("../images/", "/entrance.png"); // 之前的绿色版里用颜色值
    background-repeat: no-repeat;
    background-size: 100% 100%;
    position: absolute;
    // top: -0.55rem;
    left: 50%;
    transform: translate(-50%);
    display: flex;
    justify-content: center;
    align-items: center;
    span {
      margin-top: -0.02rem;
      font-size: 0.16rem;
      color: #fff;
      cursor: pointer;
    }
    img {
      width: 0.1rem;
      height: 0.1rem;
      position: absolute;
      right: 0.8rem;
      top: 50%;
      transform: translateY(-50%);
    }
  }
  .btn-box {
    height: 0.43rem;
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translate(-50%);
    padding: 0 .89rem;
    box-sizing: border-box;
    z-index: 999;
    .box_left {
      position: absolute;
      left: 0;
      height: 100%;
    }
    .box_right {
      position: absolute;
      right: 0rem;
      height: 100%;
    }
    .controlContent {
      height: 100%;
      @include bgUrl("../images/", "/earth_bottom_center.png");
      background-repeat: repeat-x;
      background-size: contain;
      display: flex;
      justify-content: space-around;
      align-items: center;
      box-sizing: border-box;
      margin-top: .02rem;
      .flyBtn,
      .changeBtn,
      .earthBtn,
      .layerBtn {
        min-width: 0.96rem;
        height: 0.24rem;
        font-size: 0.14rem;
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding: 0 0.1rem;
        box-sizing: border-box;
        cursor: pointer;
        img {
          height: 0.18rem;
          width: 0.18rem;
        }
        
      }
      .btnBorderCom {
        border: 1px solid red;
        border-image-slice: 4 4 4 4;
        border-image-width: 4px 4px 4px 4px;
        border-image-repeat: repeat;
        padding: .04rem 0.08rem;
        box-sizing: border-box;
        @include bgISUrl("../images/", "/btn_border.png");
        margin-right: .16rem;
        &:last-child{
          margin-right: 0;
        }
      }
      .earthBtn{
        position: relative;
        .change-lays {
          position: fixed;
          right: 0.8rem;
          bottom: 0.2rem;
          padding-top: 0.08rem;
          width: 1.4rem;
          background: #051d28;
          z-index: 9999;

          @include borderSolid(1px, "op2MainColor");
          opacity: 1;
          div {
            width: 1.4rem;
            height: 0.32rem;
            display: flex;
            justify-content: center;
            color: white;
            align-items: center;
            margin-bottom: 0.08rem;
            background: rgba(5, 29, 40, 1);
            &.active {
              @include fontColor("mainColor");
            }
          }
        }
      }
      .flying{
        @include backgroundColor("mainColor");
        color: black;
        img{
          background-color: black;
        }
      }
      .changeBtn {
        width: 0.8rem;
        // padding: 0;
        span {
          width: 40%;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .checked {
          color: #051d28;
          @include backgroundColor("mainColor");
          // padding: 0 .04rem;
          border-radius: 0.01rem;
        }
      }
    }
  }
}
</style>