<template>
  <div class="login-bg">
    <div class="login-container">
      <div class="idass-btn" @click="jumptoIdass" v-if="haveIdass">
        IDASS登录 >>
      </div>
      <div class="login-center">
        <div class="login-title">
          <span>{{systemTitle}}</span>
        </div>
        <div class="login-tabs" v-show="!autoLogin">
          <!-- <div class="login-tabs-header">
            <div
              class="login-tabs-title"
              :class="{ active: isActiveTab === '0' }"
              @click="tabsChange('0')"
            >手机验证登录</div>
            <div
              class="login-tabs-title"
              :class="{ active: isActiveTab === '1' }"
              @click="tabsChange('1')"
            >密码登录</div>
          </div> -->
          <div class="login-content">
            <div class="login-tabs-code" :class="{ active: isActiveTab === '0' }">
              <el-form style="width: 3.2rem">
                <div class="login-phone">
                  <el-input
                    v-model="phone"
                    placeholder="请输入手机号码"
                    class="login-name"
                    @input="inputPhone"
                  ></el-input>
                </div>
                <div class="login-phone-code" @keyup.enter="login">
                  <el-input
                    v-model="code"
                    type="text"
                    placeholder="请输入验证码"
                    autocomplete="off"
                    class="login-password"
                    @input="inputCode"
                  ></el-input>
                  <el-button class="check-code" @click="sendCode" :disabled="isGetCode">
                    {{
                    isGetCode
                    ? `${codeSecond}S`
                    : "发送验证码"
                    }}
                  </el-button>
                </div>
                <div class="login-btn" @click="login">登录</div>
                <!-- <div class="login-radio-version">
                    <el-radio v-model="radio" label="GREEN" @change="handleRadioChange">绿色版本</el-radio>
                    <el-radio v-model="radio" label="BLUE" @change="handleRadioChange">蓝色版本</el-radio>
                </div> -->
                <!-- <div class="login-btn-wrap">
                  <div class="login-btn" @click="login">登录</div>
                </div> -->
              </el-form>
            </div>
            <div class="login-tabs-password" :class="{ active: isActiveTab === '1' }">
              <el-form style="width: 3.2rem">
                <div class="login-account" @keyup.enter="login">
                  <el-input
                    v-model="account"
                    placeholder="请输入账号"
                    class="login-name"
                    @input="inputAccount"
                  ></el-input>
                </div>
                <div class="login-account-password" @keyup.enter="login">
                  <el-input
                    v-model="password"
                    show-password
                    placeholder="请输入密码"
                    class="login-name"
                    @input="inputPassword"
                  ></el-input>
                </div>
                <!-- <div class="login-radio-version">
                    <el-radio v-model="radio" label="GREEN" @change="handleRadioChange">绿色版本</el-radio>
                    <el-radio v-model="radio" label="BLUE" @change="handleRadioChange">蓝色版本</el-radio>
                </div> -->
                <!-- <div class="login-btn-wrap">
                  <div class="login-btn" @click="login">登录</div>
                </div> -->
                <div class="login-btn" @click="login">
                  <span>{{loginIng ? '登录中' : '登录'}}</span>
                  <i v-show="loginIng" style="margin-left:.1rem" class="el-icon-loading"></i>
                </div>
              </el-form>
            </div>
          </div>
        </div>
      </div>
      <div class="login-system">系统版本 v{{ sysVersion }}</div>
    </div>
    <!-- 免登录 -->
    <template v-if="autoLogin">
      <div class="bg-container autoLogin">
        <img src="./images/autoLogin_bg.png" alt="">
        <div class="login-loading">
          <i class="el-icon-loading icon"></i>
          <span>正在加载中....</span>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="bg-container small">
        <img src="./images/bg-small.jpg" alt="">
      </div>
      <div class="bg-container big">
        <img src="./images/bg.png" alt="">
      </div>
    </template>
  </div>
</template>
<script>
import Vue from 'vue';
import Axios from 'axios';
import JSencrypt from "jsencrypt";
import env from '../../env.js';
import { mapActions, mapMutations, mapGetters } from "vuex";
import { hopRoute } from '../air-plan/components/js/hopRoute'
export default {
  name: "login",
  data() {
    return {
      sysVersion: "",
      phone: "",
      code: "",
      account: "",
      password: "",
      codeSecond: 30,
      isGetCode: false,
      isActiveTab: "1",
      radio: localStorage.getItem('theme') || 'GREEN',
      haveIdass: false,
      loginIng:false,
      title: ""
    };
  },
  computed: {
    autoLogin() {
      if(JSON.stringify(this.$route.query) === "{}") {
        return false
      } else {
        return this.$route.query.isAutoLogin || this.$route.query.isAutoAccount
      }
    },
    ...mapGetters(['systemTitle'])
  },
  created() {
    sessionStorage.removeItem('concisionModal')
    const pubKey =
      "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCDrKWklonbo4ZFgwLgE63wt+sHiB4Uq0Tl6V6g2Aoj5IPRd4TL8mJlMkaJu/c3G212jhjbUjYkWn5HOnrUwrVN1q+mJGGUCED6ruTNMiAc1Oe5gbLwGIeyk4IMuZFUVwq7XdTgVfFo9cVRAM8jIWftJrCm63ZrqqU/AdBoU4FSTQIDAQAB";
    this.encryptor = new JSencrypt();
    this.encryptor.setPublicKey(pubKey);
    if (
      this.$route.query.isAutoLogin === "true" &&
      this.$route.query.account &&
      this.$route.query.verifyCode
    ) {
      this.isActiveTab = "1";
      this.account = this.$route.query.account || "大藤峡";
      this.password = this.$route.query.verifyCode || "1234abc#";
      this.login();
    }

    if (
      this.$route.query.isAutoLogin === "true" &&
      this.$route.query.fixToken
    ) {
      this.isActiveTab = "2";
      this.login();
    }

    if (this.$route.query.isAutoAccount === "true") {
      this.isActiveTab = "1";
      this.account = this.$route.query.account || "12345678900";
    }
  },
  beforeCreate() {
    // const label = localStorage.getItem('theme') || 'GREEN';
    // Vue.prototype.wsBaseUrl = env.wsBaseUrl + '/' + label + '/';
    // Vue.prototype.baseUrl = env.wsBaseUrl + '/' + label + '/';
    // Axios.defaults.baseURL = env.baseUrl + '/' +label + '/';
  },
  beforeMount() {
    let icon = localStorage.getItem("iconUrl")
    icon && this.changeFavicon(icon)
  },
  mounted() {
    window.document.documentElement.setAttribute( "data-theme", localStorage.getItem('themes') || 'green')
    let title = (!localStorage.getItem("title") || localStorage.getItem("title") === "") ? '无人机遥感网运营系统' : localStorage.getItem("title")
    document.title = title
    this.setSystemTitle(title)
    this.getVersion();
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("sysFunction");
    localStorage.removeItem("phone");
  },
  methods: {
    ...mapMutations(['setSystemTitle']),
    // handleRadioChange(label) {
    //    Vue.prototype.wsBaseUrl = env.wsBaseUrl + '/' + label + '/';
    //    Vue.prototype.baseUrl = env.wsBaseUrl + '/' + label + '/';
    //    Axios.defaults.baseURL = env.baseUrl + '/' +label + '/';
    //    localStorage.setItem('theme', label);
    // },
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
    getVersion() {
      this.$get("/sys/args/find/curr/sys/version").then(res => {
        this.sysVersion = res.param.currSysVersion;
      });
    },
    tabsChange(tabName) {
      this.isActiveTab = tabName;
      this.phone = "";
      this.code = "";
      this.account = "";
      this.password = "";
    },
    inputPhone(value) {
      this.phone = value;
    },
    inputCode(value) {
      this.code = value;
    },
    inputAccount(value) {
      this.account = value;
    },
    inputPassword(value) {
      this.password = value;
    },
    async login() {
      if(this.loginIng) return
      if (!this.phone && this.isActiveTab === "0") {
        return this.$message.error("请输入手机号码！");
      }
      if (!this.code && this.isActiveTab === "0") {
        return this.$message.error("请输入验证码！");
      }
      if (!this.account && this.isActiveTab === "1") {
        return this.$message.error("请输入账号！");
      }
      if (!this.password && this.isActiveTab === "1") {
        return this.$message.error("请输入账号名密码！");
      }
      try {
        this.loginIng = true
        const tempPassword = this.$route.query.verifyCode
          ? window.decodeURIComponent(this.$route.query.verifyCode)
          : this.encryptor.encrypt(this.password);
        const { code, param, msg } = await this.$post(
          "sys/login",
          {
            phone: this.isActiveTab === "0" ? this.phone : undefined,
            checkCode: this.isActiveTab === "0" ? this.code : undefined,
            account: this.isActiveTab === "1" ? this.account : undefined,
            password: this.isActiveTab === "1" ? tempPassword : undefined,
            fixToken:
              this.isActiveTab === "2"
                ? window.decodeURIComponent(this.$route.query.fixToken)
                : undefined,
            type: this.isActiveTab
          },
          { "Content-type": "application/json", Authorization: null }
        );
        if (code === 20000) {
          localStorage.setItem("phone", param.userInfo.mobile);
          localStorage.setItem("account", param.userInfo.account);
          // localStorage.setItem("token", param.token);
          sessionStorage.setItem("token", param.token);
          localStorage.setItem("btnshow", JSON.stringify(param.sysFunction));
          localStorage.setItem("role", param.userInfo.roleCode);
          localStorage.setItem("unit", param.userInfo.unitId || -1);
          sessionStorage.setItem("isOperation",!param.userInfo.isOperation && param.userInfo.isOperation != false ? 'false' : JSON.stringify(param.userInfo.isOperation));
          localStorage.setItem("sysUserId", param.userInfo.id);
          // localStorage.setItem("themes", param.theme == 1 ? "blue" : 'green');
          this.$store.commit("saveThemes", param.theme);
          localStorage.setItem("spaceError", param.spaceError);
          let title = param.title == "" ? '无人机遥感网运营系统' : param.title
          localStorage.setItem("title", title);
          document.title = title
          window.document.documentElement.setAttribute( "data-theme", param.theme == 1 ? "blue" : 'green' );
          await this.getMenuAuth();
          this.getTaskCheckedList()
          let { nestUuid, from } = this.$route.query
          if(nestUuid){
            if(from == "huainan"){
              sessionStorage.setItem('concisionModal',true)
            }
            let nest = {},taskId = null
            // await this.$post('/transmission/tower/create/task/tower/nest/uuid',{
            //   nestUuid,towerUuid
            // }).then(res=>{
            //   if(res.code == 20000){
            //     taskId = res.param.taskId
            //   }else{
            //     this.$message.error(res.msg)
            //   }
            // })
            this.$get((`/nest/get/nest/region/${nestUuid}`)).then(res=>{
              if(res.code == 20000){
                nest = res.param.nestAndRegion
                nest.id = nest.nestId
                this.$router.replace(hopRoute(nest,taskId))
              }else{
                this.$message.error(res.msg)
                this.loginIng = false
              }
            })
          }else{
            this.redirectPath();
          }
        } else {
          localStorage.removeItem("token");
          this.$message.error(msg);
          this.loginIng = false
        }
      } catch (e) {
        console.log(e);
        this.loginIng = false
        this.$message.error("账号登录错误！请重试！");
      }
    },
    async sendCode() {
      this.isGetCode = true;
      this.timer = setInterval(() => {
        if (this.codeSecond === 0) {
          this.codeSecond = 30;
          this.isGetCode = false;
          clearInterval(this.timer);
          this.timer = null;
        } else {
          this.codeSecond = --this.codeSecond;
        }
      }, 1000);
      try {
        const res = await this.$post(
          "/sys/sendCheckCode",
          { phone: this.phone },
          { "Content-type": "application/json" }
        );
        if (res.code === 20000) {
          this.$message.success("获取验证码成功");
        } else {
          this.codeSecond = 30;
          this.isGetCode = false;
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.codeSecond = 30;
        this.isGetCode = false;
        this.$message.error("获取验证码失败，请重试！");
      }
    },
    async getMenuAuth() {
      try {
        const { code, param, msg } = await this.$get("/sysMenu/listSysMenuBy");
        if (code === 20000) {
          console.log("login")
          // 冬奥会 系统设置 去除无关模块
          // 原始代码
          // localStorage.setItem(
          //   "auth",

          //   JSON.stringify(param.SysMenuEntityIPage.records)
          // );
          // 新增代码
          let sysMenuList = param.SysMenuEntityIPage.records; // Array[8], 
          sysMenuList[0].subMenuLists = sysMenuList[0].subMenuLists.filter((item)=>{
            return ["基站用户", "问题类型"].indexOf(item.name)===-1
          })
          localStorage.setItem("auth", JSON.stringify(sysMenuList))
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("获取菜单权限错误！");
      }
    },
    getTaskCheckedList(){
      let id = localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')
      this.$get(`/sysUnitFunction/list/unit/active/iden/type/function/by/unitId/${id}`).then(res=>{
        if(res.code == 20000){
          localStorage.setItem('taskCheckedList',JSON.stringify(res.param.functionList || []))
        }else{
          this.$message.error(res.msg);
        }
      })
    },
    redirectPath() {
      const redirect = decodeURIComponent(
        this.$route.query.redirect || "/home-page"
      );
      this.$router.push({
        path: redirect,
        params: {
          islogin: true
        }
      });
    },
    jumptoIdass() {
      window.location.href = "http://idaas.nanhai.gov.cn/enduser/sp/sso/nhcsdnplugin_jwt30?enterpriseId=nhcsdn"
    },
    ...mapActions(["saveUserName"]),
    ...mapMutations(["saveRoleId"])
  },
};
</script>

<style lang="scss" scoped>
.login-system {
  position: absolute;
  bottom: 3%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: rgba(255, 255, 255, 0.4);
}

//设置字体颜色为红色
input::-webkit-input-placeholder {
  color: red;
}
.login-loading {
  color: #fff;
  font-size: .24rem;
  text-align: center;
  margin-top: .5rem;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  .icon {
    font-size: .42rem;
    display: block;
    margin-bottom: .12rem;
  }
}
.login-bg {
  width: 100%;
  height: 100%;
  position: relative;
  // background: url("./images/bg.png") no-repeat center;
  // background-size: 100% 100%;
  .login-container {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 3;
  }
  .bg-container {
    position: absolute;
    width: 100%;
    height: 100%;
    display: flex;
    object-fit: fill;
    img {
      width: 100%;
    }
    &.small {
      z-index: 1;
    }
    &.big {
      z-index: 2;
    }
    &.autoLogin {
      z-index: 3;
    }
  }
}
.idass-btn {
  position: absolute;
  top: 0.16rem;
  right: 0.16rem;
  width: 1rem;
  height: 0.24rem;
  color: rgba(255, 255, 255, .8);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  // @include borderSolid(1px, "op4MainColor");
  // @include backgroundColor("op2MainColor");
  cursor: pointer;
}
.idass-btn:hover {
  @include fontColor("op6MainColor");
}
.login-center {
  position: absolute;
  height: 3.76rem;
  width: 4rem;
  top: 50%;
  right: 1.74rem;
  transform: translateY(-50%);
  .login-title {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.25rem;
    span {
      height: 0.3rem;
      font-size: 0.25rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      @include fontColor("mainColor");
      opacity: 1;
    }
  }
  .login-tabs {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: 0.32rem;
    background: rgba(0, 0, 0, 0.4);
    @include borderSolid(1px, "op2MainColor");  
    padding: .32rem;
    /deep/.el-input__inner {
      text-align: center;
      background-color: transparent;
      @include fontColor("mainColor");
      border: none;
      input::placeholder {
        @include fontColor("op6MainColor");
      }
      :focus {
        @include fontColor("mainColor");
      }
    }
    .login-tabs-header {
      width: 100%;
      height: 0.4rem;
      display: flex;
      justify-content: center;
      color: rgba(255, 255, 255, 0.6);
      .login-tabs-title {
        width: 1.6rem;
        height: 0.4rem;
        line-height: 0.4rem;
        text-align: center;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
        @include backgroundColor("op1MainColor");
        cursor: pointer;
        &.active {
          display: block;
          @include fontColor("mainColor");
          @include borderSolidBottom(2px, "mainColor");
        }
      }
    }
    .login-content {
      .login-tabs-code,
      .login-tabs-password {
        display: none;
      }
      .active {
        display: block;
      }
    }
  }
  
  .login-phone-code {
    display: flex;
    margin-top: 0.24rem;
  }

  .login-phone {
    display: flex;
    justify-content: center;
    align-items: center;
    @include fontColor("mainColor");
    span {
      width: 0.72rem;
      height: 0.24rem;
      font-size: 0.18rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      color: rgba(255, 255, 255, 1);
      opacity: 1;
    }
  }
  .login-code {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.24rem;
    span {
      width: 0.72rem;
      height: 0.24rem;
      font-size: 0.18rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      color: rgba(255, 255, 255, 1);
      opacity: 1;
    }
  }
  .login-radio-version {
    display: flex;
    align-items: center;
    justify-content: space-around;
    height: 0.45rem;
    /deep/ .el-radio__input.is-checked+.el-radio__label {
      @include fontColor("mainColor");
    }
    /deep/ .el-radio__input.is-checked .el-radio__inner {
      @include borderColor("mainColor");
      @include backgroundColor("mainColor");
    }
  }
  .login-btn-wrap {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.24rem;
  }
  .login-name, .login-password {
    display: flex;
    justify-content: center;
    align-items: center;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    border-radius: 2px;
    ::placeholder {
      @include fontColor("op4MainColor");
    }
  }
  .login-name{
    margin-top: 0.24rem;
  }
  .login-password {
    width: 2rem;
  }
  .check-code {
    @include fontColor("mainColor");
    background: transparent;
    @include borderSolid(1px, "op2MainColor");
    border-radius: 2px;
    height: 0.42rem;
    width: 1.2rem;
    font-size: 0.14rem;
    border-left: none;
  }
  .login-btn {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 0.24rem;
    width: 100%;
    height: .4rem;
    @include bgUrl("./images/", "/login_btn.png");
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 100%;
    font-size: 0.14rem;
    color: #fff;
    cursor: pointer;
  }
}
</style>