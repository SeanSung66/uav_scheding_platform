<template>
  <div id="app" :class="{'showBg':islogin}">
    <Header v-if="islogin == true && !concisionModal"></Header>
    <router-view></router-view>
    <GlobalUploader />
    <!-- <el-button type="primary" style="z-index:999999;position:fixed;top:0" @click="aaa('blue')">切换蓝色</el-button>
    <el-button type="primary" style="z-index:999999;position:fixed;top:30px;left:100px" @click="aaa('green')">切换绿色</el-button> -->
    <div class="globalMsgDialog" v-if="globalMsgDialogVisable">
      <div class="title">
        <span>消息提醒</span>
        <span class="close" @click="setGlobalMsgDialogVisable(false)">X</span>
      </div>
      <div class="content">
        <div class="content_item" v-for="(item, index) in msgList" @click="changeReadStatus(item)" :key="index">
          <div class="content_firstline">
            <span class="content_title" :title="item.title">{{item.title}}</span>
            <span v-if="item.hasRead">已读</span>
          </div>
          <div class="content_contentline" :title="item.content">{{item.content}}</div>
          <div class="content_thirdline">{{item.date}}</div>
        </div>
      </div>
      <div class="footer">
        <div class="footer_content" @click="clearAll">清空提醒</div>
        <div class="footer_content" @click="seeAll">查看全部</div>
      </div>
    </div>
  </div>
</template>

<script>
import Header from "@/components/header";
import GlobalUploader from "@/components/global-uploader";
import { mapGetters, mapMutations } from "vuex";

export default {
  data() {
    return {
      islogin: false,
      isDataManage: false,
      msgList: [
        {title: '111', hasRead: true, content: '朕已阅', date: '2021-5-1'},
        {title: '111', hasRead: true, content: '朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅朕已阅', date: '2021-5-1'},
      ],
      concisionModal:sessionStorage.getItem('concisionModal')
    };
  },
  name: "App",
  components: {
    Header,
    GlobalUploader
  },
  computed: {
    ...mapGetters(["globalMsgDialogVisable"]),
  },
  mounted() {
    // this.aaa("blue")
    // this.aaa("green")
  },
  methods: {
    ...mapMutations(['setGlobalMsgDialogVisable','setSystemTitle']),
    aaa(type){
      // document.getElementById("app").style.setProperty("--themeColor", "#000000" )
      localStorage.setItem('themes', type)
      window.document.documentElement.setAttribute( "data-theme", type );
      location.reload();
    },
    recalc() {
      let docEl = document.documentElement;
      let clientWidth = docEl.clientWidth;
      let clientHeight = docEl.clientHeight;
      if (!clientWidth) return;
      let fontSize = 100
      let times = (clientWidth / clientHeight).toFixed(2)
      if(times > 2.5){
        /** 为了适配跟设计稿的比例不一样的屏幕
         * 理论上设计稿是1920*1080，倍数是1.78，但是clientHeight*1.78整体实在有点小
         * 2.2和2.5是慢慢试出来的，感觉这两个相对来说会适合一点
         * */
        fontSize = 100 * (clientHeight * 2.2) / 1920
      } else {
        fontSize = 100 * (clientWidth / 1920);
      }
      docEl.style.fontSize = fontSize + "px";
    },
    clearAll() {},
    seeAll() {},
    changeReadStatus(item) {},
  },
  beforeMount() {
    this.recalc();
    if (document.addEventListener) {
      window.addEventListener("resize", this.recalc, false);
    }
    let title = (!localStorage.getItem("title") || localStorage.getItem("title") === "") ? '无人机遥感网运营系统' : localStorage.getItem("title")
    document.title = title
    this.setSystemTitle(title)
  },
  beforeDestroy() {
    if (document.addEventListener) {
      window.removeEventListener("resize", this.recalc, false);
    }
  },
  watch: {
    $route(to, from) {
      if (to.path == "/login" || to.path == "/") {
        this.islogin = false;
      } else {
        this.islogin = true;
      }

      if (to.path === '/data-manage') {
        this.isDataManage = true
      } else {
        this.isDataManage = false;
      }
      this.concisionModal = sessionStorage.getItem('concisionModal')
    }
  }
};
</script>

<style lang="scss">
@import "./assets/scss/reset.scss";
/* @import 'leaflet/dist/leaflet.css'; */
@import "./assets/scss/_handle.scss";
// #data-theme-color {
//   --color: #ffffff;
// }
#aaa{
  // color: var(--themeColor);

  @include fontColor("op1MainColor");
  // @include bgUrl("./assets/scss/images/", "/icon_mini_active.png");
  @include borderSolid(1px, "mainColor");
}
#app {
  --themeColor: #ffffff;
  --themeUrl: "blue";
  position: relative;
  height: 100%;
  overflow: hidden;
}
.globalMsgDialog {
  position: fixed;
  top: .64rem;
  right: 20px;
  width: 300px;
  min-height: 80px;
  max-height: 450px;
  overflow: hidden;
  border: 1px solid rgba(0, 210, 182, 0.2);
  background: #051D28;
  z-index: 10;
  .title {
    padding: 10px 24px 10px 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    border-bottom: 1px solid rgba(0, 210, 182, 0.2);
    color: #FFFFFF;
    .close {
      cursor: pointer;
    }
  }
  .content {
    max-height: 370px;
    overflow: auto;
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
    .content_item {
      border-bottom: 1px solid rgba(0, 210, 182, 0.2);
      padding-bottom: 10px;
      .content_firstline {
        display: flex;
        justify-content: space-between;
        color: #FFFFFF;
        padding: 10px 16px;
        font-size: 12px;
        .content_title {
          max-width: 235px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 14px;
        }
      }
      .content_contentline, .content_thirdline {
        padding: 0px 16px;
        font-size: 12px;
        line-height: 18px;
        color: rgba(255, 255, 255, 0.6);
      }
      .content_contentline {
				text-overflow: ellipsis;
				display: -webkit-box;
				-webkit-box-orient: vertical;
				-webkit-line-clamp: 2;
				overflow:hidden;
      }
    }
  }
  .footer {
    border-top: 1px solid rgba(0, 210, 182, 0.2);
    .footer_content {
      display: inline-block;
      width: 49%;
      padding-top: 10px;
      padding-bottom: 10px;
      text-align: center;
      @include fontColor("mainColor");
      cursor: pointer;
    }
    .footer_content:nth-child(1) {
      border-right: 1px solid rgba(0, 210, 182, 0.2);
    }
  }
}
.showBg{
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
}
.home-header {
  z-index: 999999 !important;
}
.el-message {
  top: 0.74rem !important;
}
.el-tooltip__popper {
  max-width: 500px;
}
.el-dialog,.el-message-box {
  @include bgISUrl('./assets/images/', '/modal_border.png', !important);
  border-image-slice: 12 12 12 12!important;
  border-image-width: 12px 12px 12px 12px!important;
  border: 4px solid #fff;
  background: #051d28;
}
.el-dialog__header,.el-message-box__header {
  @include borderSolidBottom(1px, "op2MainColor");
  text-align: left;
  padding: 0.1rem 0.16rem !important;
  line-height: .2rem !important;
  font-size: 0.16rem;
  position: relative;
  .el-dialog__title,.el-message-box__title {
    color: #fff;
  }
}
.el-dialog__body {
  background: rgba(5, 29, 40, 1);
  .el-input__inner {
    background: none;
    border-radius: 0;
    color: rgba(255, 255, 255, 0.8);
    @include borderSolid(1px, "op2MainColor");
  }
  .el-input__inner:focus {
    color: rgba(255, 255, 255, 0.9);
    @include borderSolid(1px, "op2MainColor");
  }
}
.el-dialog__footer {
  padding: 0.1rem 0.2rem;
  @include borderSolidTop(1px, "op2MainColor");
  .el-button {
    &:first-child{
      @include fontColor("mainColor"); 
      @include borderSolid(1px, "op2MainColor");
      background: none;
    }
    &:last-child{
      border: none;
      @include backgroundColor("mainColor"); 
      color: #051a28 !important;
    }
  }
}
.el-dialog__headerbtn {
  font-size: 0.16rem;
  height: 0.4rem;
  top: 50%;
  transform: translateY(-50%);
}

.el-input__inner {
  background-color: transparent;
}
.el-message-box__headerbtn{
  font-size: 0.16rem;
  height: 0.4rem;
  top: 50%;
  transform: translateY(-50%);
}
.el-message-box__headerbtn:hover .el-message-box__close,.el-dialog__headerbtn:hover .el-dialog__close{
  @include fontColor("mainColor");
}
.el-message-box {
  width: 6.4rem;
  .el-message-box__content {
    color: white;
  }
  .el-message-box__btns {
    > button {
      @include fontColor("mainColor");
      background-color: transparent;
      @include borderSolid(1px, "op2MainColor");
      &:last-child {
        color: #051d28;
        @include backgroundColor("mainColor");
      }
    }
  }
  .el-input__inner {
    border-radius: none;
    @include borderSolid(1px, "op2MainColor");
    @include fontColor("mainColor");
  }
}
</style>


<style lang="scss">
// 自定义确认框样式，写在组件里会导致该组件没加载时其他用到的页面样式没生效
.customMesgBox {
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  .el-message-box__title {
    color: white;
  }
  .el-message-box__message {
    color: rgba(255, 255, 255, 0.8);
  }
  .el-button {
    background: none;
    @include fontColor("mainColor");
    @include borderSolid(1px, "op2MainColor");
  }
}
</style>

<style lang="scss">
.el-notification {
  background: rgba(5, 29, 40, 1) !important;
  @include borderSolid(1px, "op2MainColor");
  z-index: 9999999 !important;
  .el-notification__title {
    color: rgba(255, 255, 255, 0.8);
  }
  .el-notification__content {
    color: #fff;
  }
}
.el-popover{
  color: #fff;
  @include borderColor("op8MainColor");
  border-radius: 2px;
  background: rgba(5, 26, 40, 1);
  user-select: none;
  .popper__arrow {
    display: none;
  }
  .el-popconfirm__main{
    margin-bottom: .05rem;
  }
  .el-button--mini, .el-button--mini.is-round{
    padding: .05rem .1rem;
  }
}
</style>

<style lang="scss">
::-webkit-scrollbar {
    width: 6px;
    height: 6px;
    @include backgroundColor("op2MainColor");
}
::-webkit-scrollbar-thumb {
  border-radius: 3px;
  @include backgroundColor("op4MainColor");
	background-clip: padding-box;
}
::-webkit-scrollbar-thumb:hover {
  @include backgroundColor("op6MainColor");
}
</style>
