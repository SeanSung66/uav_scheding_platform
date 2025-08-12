<template>
  <div class="home-header">
    <span class="home-title">{{
      systemTitle ? systemTitle : "无人机遥感网运营系统"
    }}</span>
    <div class="left-logo">
      <!-- <img v-if="!imgUrl" src="./logo.png" alt />
      <img v-else :src="imgUrl" alt /> -->
      <img src="./WOlogo.png" alt />
    </div>
    <!-- {{username}} -->
    <div class="menu-left">
      <!-- <div class="item-box">
        <router-link to="/" :class="{active: currentActiveName === '/'}">主页</router-link>
        <div :class="['item-inner', { 'active': currentActiveName === '/' }]">
          <router-link to="/control-center">主页</router-link>
        </div>
      </div> -->
      <div class="item-box" v-for="(item, i) in headerLeftList" :key="i">
        <router-link
          :to="item.to"
          tag="div"
          :class="[
            'item-inner',
            {
              active:
                currentActiveName === item.to ||
                currentActiveName === item.childTo,
            },
          ]"
          >{{ item.name }}
        </router-link>
      </div>
    </div>
    <div class="menu-right">
      <div class="item-box" v-for="(item, i) in headerRightList" :key="i">
        <router-link
          :to="item.to"
          tag="div"
          :class="[
            'item-inner',
            {
              active:
                currentActiveName === item.to ||
                currentActiveName === item.childTo,
            },
          ]"
          >{{ item.name }}
        </router-link>
      </div>
    </div>
    <!-- <div class="global_msg_icon">
      <img src="./icon_global_msg.png" alt="消息提醒" @click="showMsgDialog">
    </div> -->
    <div class="user-info">
      <!-- <div class="right-logo">
        <img src="./user.png" alt />
      </div> -->
      <el-dropdown placement="bottom" @command="handleDropDown">
        <span class="el-dropdown-link">
          <span style="display: inline-block">{{ userName }}</span>
          <i class="el-icon-caret-bottom el-icon--right icon"></i>
        </span>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="/sysUser/getUserInfo" class="tops"
            >修改信息</el-dropdown-item
          >
          <el-dropdown-item command="/sysUser/updateUserPassword" class="tops"
            >修改密码</el-dropdown-item
          >
          <el-dropdown-item command="/sys/logout" class="tops"
            >退出登录</el-dropdown-item
          >
        </el-dropdown-menu>
      </el-dropdown>
    </div>
    <el-dialog
      width="30%"
      class="modal"
      :title="dialogTitle"
      :visible.sync="isShowDialog"
      :modal="false"
    >
      <div
        :is="currentDialog"
        :accountName="accountName"
        :phoneNumber="phoneNumber"
        :isOriginPasswordError="isOriginPasswordError"
        :originPassword="originPassword"
        :newPassword="newPassword"
        :errorMsg="errorMsg"
        @handleAccountNameInput="handleAccountNameInput"
        @handlePhoneNumberInput="handlePhoneNumberInput"
        @handleOriginPasswordInput="handleOriginPasswordInput"
        @handleNewPasswordInput="handleNewPasswordInput"
      ></div>
      <span slot="footer" class="dialog-footer">
        <el-button
		    class="btn"
          size="mini"
          @click="isShowDialog = false"
          >取消</el-button
        >
        <el-button
          class="btn"
          type="primary"
          size="mini"
          @click="handleSubmit"
          >确认修改</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
import JSencrypt from "jsencrypt";
import ChangeUserInfo from "./components/ChangeUserInfo";
import ResetUserPassword from "./components/ResetUserPassword";
import { headerRouter } from "./headerRouter";
import { mapMutations,mapGetters } from "vuex";

export default {
  name: "uniheader",
  components: {
    ChangeUserInfo,
    ResetUserPassword,
  },
  data() {
    return {
      unitId: localStorage.getItem("unit"),
      baseUrl: `http://${this.wsBaseUrl}`,
      userName:
        localStorage.getItem("account") || localStorage.getItem("phone"),
      currentActiveName: "",
      role: localStorage.getItem("role"),
      imgUrl: null,
      dialogTitle: "修改信息",
      isShowDialog: false,
      accountName: "",
      phoneNumber: "",
      originPassword: "",
      newPassword: "",
      currentDialog: null,
      updateUrl: "",
      isOriginPasswordError: false,
      errorMsg: "",
      headerList: [],
      headerLeftList: [],
      headerRightList: [],
    };
  },
  computed: {
    ...mapGetters(["systemTitle"]),
  },
  created() {
    if (localStorage.getItem("auth")) {
      const headerAuthList = JSON.parse(localStorage.getItem("auth")).reverse();
      this.headerList = headerRouter
        .map((item) => {
          let tempItem = null;

          headerAuthList.forEach((authItem) => {
            // console.log('item.name === authItem.name: ', item.name === authItem.name);
            if (item.name === authItem.name) {
              tempItem = {
                ...item,
                ...authItem,
              };
            }
          });
          return tempItem;
        })
        .filter((item) => item);
      let btnShow = JSON.parse(localStorage.getItem("btnshow"));
      let analyseCenter = false
      let dataManage = false
      btnShow.forEach(item=>{
        // idenValue字段是分析应用独有的，其他的值都为-1
        if(item.idenValue>=0 && item.active){
          if(item.active){
            analyseCenter = item.active
          }
        }else if(item.name == '全景' || item.name == '点云'){
          if(item.active){
            dataManage = item.active
          }
        }
      })
      this.headerList.forEach((item) => {
        if (item.name == "分析应用") {
          item.show = analyseCenter
        } 
        // else if (item.name == "数据管理") {
        //   item.show = dataManage
        // }
      });
      this.headerLeftList = this.headerList.filter(
        (item) => item.menuPos === "left" && item.show
      );
      // 通过后端返回的按钮权限控制分析中台和异常发现页面是否显示
      this.headerRightList = this.headerList.filter(
        (item) => item.menuPos === "right" && item.show
      );
    }

    const pubKey =
      "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCDrKWklonbo4ZFgwLgE63wt+sHiB4Uq0Tl6V6g2Aoj5IPRd4TL8mJlMkaJu/c3G212jhjbUjYkWn5HOnrUwrVN1q+mJGGUCED6ruTNMiAc1Oe5gbLwGIeyk4IMuZFUVwq7XdTgVfFo9cVRAM8jIWftJrCm63ZrqqU/AdBoU4FSTQIDAQAB";
    this.encryptor = new JSencrypt();
    this.encryptor.setPublicKey(pubKey);
    if (sessionStorage.getItem("token") && this.unitId !== "null") {
      this.getUnitInfo();
    }
  },
  methods: {
    ...mapMutations(["hideGlobalUploader", 'setGlobalMsgDialogVisable', 'setSystemTitle']),
    // 获取单位信息
    getUnitInfo() {
      this.fileList = [];
      this.$post("/sysUnit/getSysUnit", {
        id: this.unitId,
      }).then((res) => {
        if (res.code == 20000) {
          const { title, iconUrl, faviconUrl } = res.param.sysUnitEntity;
          this.setSystemTitle(title)
          this.imgUrl = iconUrl ? this.baseUrl + iconUrl : "";
          let saveFaviconUrl = faviconUrl ? this.baseUrl + faviconUrl : "";
          this.changeFavicon(saveFaviconUrl); // 动态修改网站图标
          localStorage.setItem("iconUrl", saveFaviconUrl)
        }
      });
    },
    // 设置html图标
    changeFavicon(iconUrl) {
      let $favicon = document.querySelector('link[rel="icon"]');
      if ($favicon !== null) {
        $favicon.href = iconUrl;
      } else {
        $favicon = document.createElement("link");
        $favicon.rel = "icon";
        $favicon.href = iconUrl;
        document.head.appendChild($favicon);
      }
    },
    showMsgDialog() {
      this.setGlobalMsgDialogVisable(true)
    },
    handleAccountNameInput(value) {
      this.accountName = value;
    },
    handlePhoneNumberInput(value) {
      this.phoneNumber = value;
    },
    handleOriginPasswordInput(value) {
      this.originPassword = value;
      this.isOriginPasswordError = false;
    },
    handleNewPasswordInput(value) {
      this.newPassword = value;
    },
    async handleDropDown(command) {
      if (command === "/sys/logout") {
        await this.logout(command);
        this.hideGlobalUploader();
        return;
      }

      const curOperation = {
        "/sysUser/getUserInfo": {
          text: "修改信息",
          com: ChangeUserInfo,
          request: this.getUserInfo,
          updateUrl: "/sysUser/updateUserInfo",
        },
        "/sysUser/updateUserPassword": {
          text: "修改密码",
          com: ResetUserPassword,
          request: () => {},
          updateUrl: "/sysUser/updateUserPassword",
        },
      };

      await curOperation[command].request(command);
      this.updateUrl = curOperation[command].updateUrl;
      this.dialogTitle = curOperation[command].text;
      this.currentDialog = curOperation[command].com;
      this.isShowDialog = true;
    },
    async getUserInfo(url) {
      try {
        const { code, param, msg } = await this.$post(
          url,
          {},
          {
            "Content-type": "application/json",
          }
        );

        if (code === 20000) {
          const { sysUserEntity } = param;
          this.accountName = sysUserEntity.account;
          this.phoneNumber = sysUserEntity.mobile;
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error("获取用户详情错误，请联系管理员！");
      }
    },
    // 检测新密码（长度8位以上包含数字字母特殊字符其中两种或两种以上）
    checkNewPassword(){
      let reg = new RegExp(/^(?![A-Z]+$)(?![a-z]+$)(?!\d+$)(?![\W_]+$)\S{9,}$/g) 
      return reg.test(this.newPassword)
    },
    async handleSubmit() {
      if(this.updateUrl === "/sysUser/updateUserPassword" && !this.checkNewPassword()){
        this.$message.error("新密码必须满足长度8位以上、包含数字字母特殊字符其中两种或两种以上");
        return
      }
      const data =
        this.updateUrl !== "/sysUser/updateUserInfo"
          ? {
              destPassword: this.encryptor.encrypt(this.newPassword),
              originPassword: this.encryptor.encrypt(this.originPassword),
            }
          : {
              account: this.accountName,
              mobile: this.phoneNumber,
            };
      try {
        const { code, msg } = await this.$post(this.updateUrl, data, {
          "Content-type": "application/json",
        });
        if (code === 20000) {
          this.accountName = "";
          this.phoneNumber = "";
          this.originPassword = "";
          this.newPassword = "";
          this.isShowDialog = false;
          this.isOriginPasswordError = false;
          this.$message.success("操作成功");
          if (this.updateUrl === "/sysUser/updateUserInfo") {
            this.removeLocalStorage();
            this.$router.push({
              name: "login",
            });
          }
        } else {
          if (this.updateUrl !== "/sysUser/updateUserInfo") {
            this.isOriginPasswordError = true;
            this.errorMsg = msg;
          }
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("未知错误，请联系管理员！");
      }
    },
    async logout(url) {
      try {
        const { code, msg } = await this.$get(
          url,
          {},
          {
            "Content-type": "application/json",
            Authorization: sessionStorage.getItem("token"),
          }
        );
        if (code === 20000) {
          // this.$message.success("退出登录成功！");
          this.removeLocalStorage();
          this.removeSessionStorage();
          this.$router.push({
            name: "login",
          });
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("未知错误，请联系管理员！");
      }
    },
    removeLocalStorage() {
      localStorage.removeItem("phone");
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("auth");
      localStorage.removeItem("sysFunction");
      localStorage.removeItem("subMenuAuth");
      localStorage.removeItem("btnShow");
      localStorage.removeItem("taskCheckedList");
    },
    removeSessionStorage() {
      sessionStorage.getItem("closedWarningList") &&
        sessionStorage.removeItem("closedWarningList");
      sessionStorage.getItem("defectingAIList") &&
        sessionStorage.removeItem("defectingAIList");
      sessionStorage.getItem("meterReadingAIList") &&
        sessionStorage.removeItem("meterReadingAIList");
      sessionStorage.getItem("thermometryAIList") &&
        sessionStorage.removeItem("thermometryAIList");
    },
  },
  watch: {
    $route(to, from) {
      // console.log(to, from);
      this.currentActiveName = to.path;
      if (to.path == "/control-live") {
        this.currentActiveName = "/control-center";
      }
    },
  },
  mounted() {
    this.currentActiveName = this.$route.path;
    if (this.$route.path == "/control-live") {
      this.currentActiveName = "/control-center";
    }
  },
};
</script>
<style lang="scss" scoped>
.home-header {
  @include bgUrl("./", "/header.png");
  // background-image: url("./header.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  width: 100%;
  height: 0.64rem;
  line-height: 0.64rem;
  text-align: center;
  user-select: none;
  position: absolute;
  color: #fff;
  font-size: 0.16rem;
  z-index: 99999 !important;
  .home-title {
    color: #fff;
    font-size: 0.26rem;
  }
  .left-logo {
    display: flex;
    justify-content: center;
    align-items: center;
    position: absolute;
    left: 0.2rem;
    top: 0.14rem;
    width: 1.45rem;
    height: 0.32rem;
    line-height: .32rem;
    img {
      height: 0.32rem;
    }
  }

  .menu-left, .menu-right {
    position: absolute;
    top: 0;
    width: 6.54rem;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    .item-box {
      flex-basis: 1rem;
      .item-inner {
        cursor: pointer;
        width: 1.44rem;
        line-height: 0.32rem;
        position: relative;
        transition: linear all 0.1s;
        display: inline-block;
        color: #fff;
        height: .32rem;
        // background-image: url("./no_active.png");
        @include bgUrl("./", "/no_active.png");
        background-repeat: no-repeat;
        background-size: 100% 100%;
        &.active {
          // background-image: url("./active.png");
          @include bgUrl("./", "/active.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          color: #fff;
        }
      }
    }
  }
  .menu-left{
    left: 1rem;
  }
  .menu-right {
    right: 1rem;
    .item-box {
      .item-inner{
        @include bgUrl("./", "/no_active_right.png");
        // background-image: url("./no_active_right.png");
        &.active {
          @include bgUrl("./", "/active_right.png");
          // background-image: url("./active_right.png");
        }
      }
    }
    
  }
}
.tops {
  z-index: 99999;
}
.global_msg_icon {
  position: absolute;
  right: 1.6rem;
  top: 0.1rem;
  img {
    width: 15px;
  }
}
.user-info {
  position: absolute;
  right: .16rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.45rem;
  height: .34rem;
  display: flex;
  .icon{
    position: absolute;
    right: .08rem;
    @include borderSolid(1px, "op2MainColor");
    @include fontColor("mainColor");
    font-size: .12rem;
  }
}
/deep/.el-dropdown {
  color: #fff;
  height: 0.36rem;
  width: 100%;
  display: flex;
  align-items: center;
}
/deep/.el-dropdown-link {
  display: flex;
  align-items: center;
  height: .36rem;
  line-height: .36rem;
  width: 100%;
  padding-left: 0.25rem;
  position: relative;
  color: white;
}
/deep/ .el-dropdown .el-dropdown-selfdefine:focus:active, .el-dropdown .el-dropdown-selfdefine:focus:not(.focusing){
  display: inherit !important;
}
/deep/.el-form-item {
  text-align: left;
  .el-form-item__label {
    color: #fff;
  }
}

/deep/.el-input {
  background-color: #051d28;
  .el-input__inner {
    color: rgba(255, 255, 255, 1);
    @include borderSolid(1px, "op2MainColor");
    background-color: #051d28 !important;
  }
}

/deep/.el-button {
  background-color: #051d28;
  @include fontColor("mainColor");
  @include borderSolid(1px, "op2MainColor");
}
/deep/.el-dropdown-menu {
  z-index: 99999999 !important;
}
.dialog-footer{
  .btn {
    &:first-child{
      padding-left: 0.3rem; 
      padding-right: 0.3rem;
      @include fontColor("mainColor"); 
      @include borderSolid(1px, "op2MainColor");
    }
    &:last-child{
      border: none;
      @include backgroundColor("mainColor"); 
      color: #051a28;
    }
  }
}
</style>