<template>
  <div class="dataCenter">

    <div class="left-content">
      <div class="typeList">
        <div 
          class="type-item"
          v-for="(item, index) in typeList" 
          :class="typeActive === index ? $store.state.themes == 'blue' ? 'active-blue' : 'active-green' : ''"
          :key="index" 
          @click="changeType(index)" 
        >
          <img 
            :src="typeActive === index ? item.centerActive : item.url" 
            class="icon" 
            alt="" 
          />
          <span class="txt">{{item.txt}}</span>
        </div>
      </div>
      <span class="go-data-show" @click="goDataShow" v-if="false">
        <img src="../images/earth.png" class="img" @click="goDataShow"/>
        数据展示
      </span>
    </div>
    
    <div class="right-content">
      <div class="header" v-if=" !(this.typeActive === 2 || this.typeActive===3)">
        <div class="header-left">
          <div
            class="header-item"
            v-for="(item, index) in tabList"
            :key="item.key"
            :class="tabActive === item.key ? 'active' : ''"
            @click="changeTab(item)"
          >{{item.txt}}</div>
        </div>
      </div>
      <div class="main">
        <component
          :typeActive="typeList[typeActive].key"
          :is="typeList[typeActive][`${tabActive}Component`]"
        />
      </div>

    </div>
    <PosterizeTimeProgress>
    </PosterizeTimeProgress>
  </div>
</template>

<script>
import {typeList, configTabList} from "../config"
import Auto from "./components/auto"
import Upload from "./components/upload"
import FireUpload from "./components/winter-olympic/fireUpload"
import FireAuto from "./components/winter-olympic/fireAuto"
import FiredPage from "./components/winter-olympic/FiredPage"
import PosterizeTimeProgress from "./components/videoPosterizeTime/posterizeTimeProgress"
import {mapState} from "vuex"
export default {
  data() {
    return {
      typeList,  // 分类列表
      typeActive: Number(sessionStorage.getItem('typeActive')),  // 当前分类
      tabList: [],  // 导航栏
      tabActive: "auto",  // 当前导航,
    }
  },
  mounted() {
    this.getTypeActive()
    this.wsPosterizeTimeProgress = null
  },
  computed: {
    ...mapState(["isShowPosterizeTimeProgress"]),
  },
  watch: {
    typeActive(newVal) {
      sessionStorage.setItem('typeActive', newVal)
    }
  },
  methods:{
    // 获取路由跳转分类
    getTypeActive(){
      this.typeActive = this.$route.params.typeActive || Number(sessionStorage.getItem('typeActive'))
      this.getTabList()
    },
    // 切换分类
    changeType(index){
      if(this.typeActive === index){
        return
      }
      this.typeActive = index
      this.getTabList(()=>{
        this.tabActive = this.tabList[0].key
      })
    },
    // 获取导航栏
    getTabList(callback) {
      this.tabList = configTabList.filter((item) => {
        return typeList[this.typeActive][item.key]
      })
      this.tabActive = this.tabList[0].key
      typeof(callback) === "function" && callback()
    },
    // 切换导航栏
    changeTab(item){
      if(item.key === this.tabActive){
        return
      }
      this.tabActive = item.key
    },
    // 返回
    goDataShow(){
      this.$router.push({
        name:'dataShow',
      });
    }
          
  }, 
  components: {
    Auto,
    Upload,
    FireAuto, // 数据管理-> 火情-自动上传
    FiredPage, // 过火范围组件
    FireUpload, // 冬奥会 数据管理 火情 手动上传（此模块不使用）
    PosterizeTimeProgress
  }
}
</script>

<style lang="scss" scoped>
  .dataCenter {
    margin-top: .64rem;
    height: 100%;
    display: flex;
    justify-content: flex-start;
    .left-content {
      width: .64rem;
      height: 100%;
      @include backgroundColor("op2MainColor");
      box-sizing: border-box;
      position: relative;
      .go-data-show{
        color: #fff;
        font-size: .14rem;
        text-align: center;
        display: inline-block;
        width: 100%;
        box-sizing: border-box;
        cursor: pointer;
        position: absolute;
        bottom: .8rem;
        .img{
          width: .32rem;
          margin: 0 auto .08rem;
          display: block;
        }
      }
      .typeList {
        padding: .17rem 0;
        .type-item{
          text-align: center;
          padding: .08rem 0 .05rem 0;
          // margin-bottom: .21rem;
          cursor: pointer;
          &.active-blue {
            border-radius: .02rem;
            background: linear-gradient(#1cc1ff 0%, #00e5ff 100%);
            .txt {
              color: #051a28;
            }
          }
          &.active-green {
            border-radius: .02rem;
            background: linear-gradient(#40E0E0 0%, #11FFF1 100%);
            .txt {
              color: #051a28;
            }
          }
          .icon {
            width: .24rem;
          }
          .txt {
            display: block;
            font-size: 14px;
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }
    }
    .right-content {
      width: calc( 100% - .64rem);
      .header {
        font-size: .14rem;
        display: flex;
        justify-content: space-between;
        padding: 0 .16rem;
        height: .4rem;
        line-height: .4rem;
        @include borderSolidBottom(1px, "op1MainColor");
        box-sizing: border-box;
        @include backgroundColor("op04MainColor");
        @include borderSolidBottom(1px, "op2MainColor");
        .header-left {
          display: flex;
          justify-content: flex-start;
          .header-item {
            padding: 0 .16rem;
            color: rgba(255, 255, 255, 0.6);
            cursor: pointer;
            margin-right: .32rem;
            &.active {
              @include borderSolidBottom(1px, "mainColor");
              @include fontColor("mainColor");
            }
          }
        }
      }
      .main {
        margin: .16rem;
        // @include borderSolid(1px, "op2MainColor");
        height: calc(100% - 1.36rem);
      }
    }
  }
  .header-right {
    /deep/ .el-button {
      background: none;
      @include borderSolid(1px, "mainColor");
      font-size: .14rem;
      padding: .03rem .16rem;
      @include fontColor("mainColor");
    }
  }
</style>
