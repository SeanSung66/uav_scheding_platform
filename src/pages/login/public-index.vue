<template>
  <div class="public_login">
    <div class="login_header">
      <img class="login_logo" src="./images/logo.png" alt="">
      <img class="login_iflyer" src="./images/iflyer.png" alt="">
    </div>
    <el-card class="login_main" shadow='never'>
      <el-carousel trigger="click" class="login_carousel">
        <el-carousel-item v-for="(item,index) in carouselImgList" :key="index">
          <img :src="item" alt="">
        </el-carousel-item>
      </el-carousel>
      <div class="login_input">
        <div class="input_header">用户登录</div>
        <div class="input_main">
          <div class="input_account" @keyup.enter="login">
            <el-input
              placeholder="请输入账号"
              prefix-icon="el-icon-user"
              v-model="account"
              @input="inputChange">
            </el-input>
            <transition name="el-fade-in-linear">
              <div class="account_error_code" v-show="accountErrorCode">{{accountErrorCode}}</div>
            </transition>
          </div>
          <div class="input_password" @keyup.enter="login">
            <el-input
              placeholder="请输入密码"
              prefix-icon="el-icon-lock"
              v-model="password"
              show-password
              @input="inputChange">
            </el-input>
            <transition name="el-fade-in-linear">
              <div class="password_error_code" v-show="passwordErrorCode">{{passwordErrorCode}}</div>
            </transition>
          </div>
        </div>
        <div class="input_submit" @click="login">
          <span>{{loginIng ? '登 录 中' : '登 录'}}</span>
          <i v-show="loginIng" style="margin-left:.1rem" class="el-icon-loading"></i>
        </div>
      </div>
    </el-card>
    <div class="login_statement">
      <span>©2017- 广州中科云图智能科技有限公司 版权所有</span>
      <span>Guangzhou iMapCloud Intelligent Technology Co.Ltd</span>
      <span>粤ICP备17078765号</span>
    </div>
  </div>
</template>

<script>
import JSencrypt from "jsencrypt";
import { mapActions, mapMutations } from "vuex";
import login_city from './images/login_city.jpg';
import login_electric from './images/login_electric.jpg';
import login_water from './images/login_water.jpg';
export default {
  name: "login",
  data() {
    return {
      account: '',
      password: '',
      carouselImgList:[login_city, login_electric, login_water],
      loginIng:false,
      accountErrorCode: '',
      passwordErrorCode: '',
    };
  },
  created() {
    const pubKey =
      "MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCDrKWklonbo4ZFgwLgE63wt+sHiB4Uq0Tl6V6g2Aoj5IPRd4TL8mJlMkaJu/c3G212jhjbUjYkWn5HOnrUwrVN1q+mJGGUCED6ruTNMiAc1Oe5gbLwGIeyk4IMuZFUVwq7XdTgVfFo9cVRAM8jIWftJrCm63ZrqqU/AdBoU4FSTQIDAQAB";
    this.encryptor = new JSencrypt();
    this.encryptor.setPublicKey(pubKey);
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
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("sysFunction");
    localStorage.removeItem("phone");
  },
  methods: {
    inputChange(){
      this.accountErrorCode = ''
      this.passwordErrorCode = ''
    },
    ...mapMutations(['setSystemTitle']),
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
    async login() {
      if(this.loginIng) return
      if (!this.account && !this.password) {
        this.accountErrorCode = '请输入账号'
        this.passwordErrorCode = '请输入密码'
        return
      }
      if (!this.account) {
        this.accountErrorCode = '请输入账号'
        return
      }
      if (!this.password) {
        this.passwordErrorCode = '请输入密码'
        return
      }
      try {
        this.loginIng = true
        const tempPassword = this.$route.query.verifyCode
          ? window.decodeURIComponent(this.$route.query.verifyCode)
          : this.encryptor.encrypt(this.password);
        const { code, param, msg } = await this.$post(
          "sys/login",
          {
            phone: undefined,
            checkCode: undefined,
            account: this.account,
            password: tempPassword,
            fixToken: undefined,
            type: '1'
          },
          { "Content-type": "application/json", Authorization: null }
        );
        if (code === 20000) {
          localStorage.setItem("phone", param.userInfo.mobile);
          localStorage.setItem("account", param.userInfo.account);
          sessionStorage.setItem("token", param.token);
          localStorage.setItem("btnshow", JSON.stringify(param.sysFunction));
          localStorage.setItem("role", param.userInfo.roleCode);
          localStorage.setItem("unit", param.userInfo.unitId || -1);
          sessionStorage.setItem("isOperation",!param.userInfo.isOperation && param.userInfo.isOperation != false ? 'false' : JSON.stringify(param.userInfo.isOperation));
          localStorage.setItem("sysUserId", param.userInfo.id);
          this.$store.commit("saveThemes", param.theme);
          localStorage.setItem("spaceError", param.spaceError);
          let title = param.title == "" ? '无人机遥感网运营系统' : param.title
          localStorage.setItem("title", title);
          document.title = title
          window.document.documentElement.setAttribute( "data-theme", param.theme == 1 ? "blue" : 'green' );
          await this.getMenuAuth();
          this.getTaskCheckedList()
          this.redirectPath();
        } else {
          if(code == 40100){
            this.passwordErrorCode = msg
          }else if(code == 50000){
            this.accountErrorCode = msg
          }
          localStorage.removeItem("token");
          this.loginIng = false
        }
      } catch (e) {
        console.log(e);
        this.loginIng = false
        this.passwordErrorCode = '登录失败！请重试！'
      }
    },
    async getMenuAuth() {
      try {
        const { code, param, msg } = await this.$get("/sysMenu/listSysMenuBy");
        if (code === 20000) {
          localStorage.setItem(
            "auth",

            JSON.stringify(param.SysMenuEntityIPage.records)
          );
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
    ...mapActions(["saveUserName"]),
    ...mapMutations(["saveRoleId"])
  },
};
</script>

<style lang="scss" scoped>
  .public_login{
    position: relative;
    height: 100%;
    background-color: #eee;
    .login_header{
      display: flex;
      align-items: center;
      position: absolute;
      top: 13.4%;
      left: 50%;
      transform: translateX(-50%);
      .login_logo{
        width: .9rem;
        height: .52rem;
        margin-right: .15rem;
      }
      .login_iflyer{
        width: 2.7rem;
        height: .57rem;
      }
    }
    .login_main{
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%,-44%);
      width: 10.19rem;
      height: 5.17rem;
      .login_carousel{
        width: 5.07rem;
        height: 100%;
        /deep/.el-carousel__container{
          height: 100%;
        }
        img{
          width: 100%;
          height: 100%;
          object-fit:cover;
        }
      }
      .login_input{
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex: 1;
        width: 0;
        height: 100%;
        .input_header{
          font-size: .22rem;
          font-weight: bold;
          color: #333333;
          margin-bottom: .41rem;
        }
        .input_main{
          display: flex;
          flex-direction: column;
          align-items: center;
          /deep/.el-input,
          /deep/.el-input__inner{
            width: 3.25rem;
            height: .48rem;
            line-height: .48rem;
            background: #FAFCFF;
          }
          .input_account,.input_password{
            position: relative;
            margin-bottom: .38rem;
            .password_error_code,.account_error_code{
              position: absolute;
              bottom: -.16rem;
              font-size: .12rem;
              color: #f00;
            }
          }
          /deep/.el-input--prefix .el-input__inner{
            padding-left: .43rem;
          }
          /deep/.el-input__prefix{
            width: .38rem;
          }
        }
        .input_submit{
          display: flex;
          justify-content: center;
          align-items: center;
          width: 3.27rem;
          height: .41rem;
          margin-top: .2rem;
          background-color: rgba(0, 86, 210, .9);
          border-radius: .02rem;
          color: #fff;
          font-size: .15rem;
          cursor: pointer;
          &:hover{
            background-color: rgba(0, 86, 210, 1);
          }
          &:active{
            background-color: rgba(0, 86, 210, .6);
          }
        }
      }
    }
    .login_statement{
      display: flex;
      flex-direction: column;
      align-items: center;
      position: absolute;
      bottom: .35rem;
      left: 50%;
      width: 100%;
      transform: translateX(-50%);
      color: #7C7D7E;
      font-size: .14rem;
      span{
        margin: .05rem 0;
      }
    }
    .el-card{
      border-radius: 0;
    }
    /deep/.el-card__body{
      display: flex;
      width: 100%;
      height: 100%;
      padding: 0;
    }
  }
</style>