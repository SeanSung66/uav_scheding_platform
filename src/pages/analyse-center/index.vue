<template>
  <div class="system-setup-containers">
    <div class="content">
      <img class="content-left-bg" :src="require('./image/'+$store.state.themes+'/left_out_border.png')" alt="" />
      <img class="content-right-bg" :src="require('./image/'+$store.state.themes+'/right_out_border.png')" alt="" />
      <div class="module-box">
        <div class="module-select" @click="selectChangeShow">
          {{ selectTypeName }}
          <div class="select-triangle">
            <img :src="require('./image/'+$store.state.themes+'/small_triangle.png')" alt="" />
          </div>
          <i class="go-back el-icon-arrow-left" @click.stop="goAbnormalFind"></i>
          <div
            class="select-content"
            @click.stop
            :class="{ 'select-show': selectShow }"
            :style="{ height: `${btnData.length * 0.5}rem` }"
          >
            <!-- <img
              class="select-top-bg"
              src="./image/select_top_border.png"
              alt=""
            /> -->
            <div
              class="select-item"
              :class="{ 'select-active': item.typeName == selectTypeName }"
              v-for="(item, index) in btnData"
              :key="index"
              @click="selectItem(item)"
            >
              {{ item.typeName }}
            </div>
            <!-- <img
              class="select-bottom-bg"
              src="./image/select_bottom_border.png"
              alt=""
            /> -->
          </div>
        </div>

        <div class="module-swith">
          <img
            class="arrow-left"
            v-if="tabList.length > 6"
            @click="rollBtn('pre')"
            :src="require('../abnormal-find/images/'+$store.state.themes+'/arrow_left.png')"
            alt=""
          />
          <div class="swith-btn">
            <div
              class="btn"
              :class="{ 'btn-active': item.url == activeName }"
              v-for="(item, index) in showTabList"
              :key="index"
              @click="checkActive(item)"
            >
              {{ item.name }}
            </div>
          </div>
          <img
            class="arrow-right"
            v-if="tabList.length > 6"
            @click="rollBtn('next')"
            :src="require('../abnormal-find/images/'+$store.state.themes+'/arrow_right.png')"
            alt=""
          />
        </div>
      </div>
      <component
        class="content-component"
        v-if="changeModal"
        :key="key"
        :is="redirectName"
        :typeId="typeId"
        :isShowAIIdentifier="isShowAIIdentifier"
        :showMark.sync="showMark"
        :isRefresh="isRefresh"
        :activeName="activeName"
        @showAIIdentifier="showAIIdentifier"
        @changePhoto="changePhoto"
        @closeAIIdentifier="closeAIIdentifier"
        @setMark="setMark"
        @refresh="refresh"
      >
      </component>
    </div>
    <AIIdentifier
      v-if="isShowAIIdentifier"
      :identifierType="identifierType"
      :isShowAIIdentifier.sync="isShowAIIdentifier"
      :currentResult="currentResult"
      :refCurrentResult="refCurrentResult"
      :timeStamp="timeStamp"
    >
    </AIIdentifier>
    <component
      v-if="showMark"
      :is="markCompontent"
      :showMark.sync="showMark"
      :isRefresh="isRefresh"
      :currentMarkPhoto="currentMarkPhoto"
      :type="typeId"
      :tagList="tagList"
      :activeName="activeName"
      :photoList="photoList"
      @hideMark="hideMark"
    ></component>
    <!-- <Mark
      v-if="showMark"
      :showMark.sync="showMark"
      :isRefresh="isRefresh"
      :currentMarkPhoto="currentMarkPhoto"
      :type="typeId"
      :tagList="tagList"
      :activeName="activeName"
      :photoList="photoList"
      @hideMark="hideMark"
    ></Mark> -->
  </div>
</template>

<script>
// import Defecting from "./components/defecting/index";
// import Thermometry from "./components/thermometry/index";
// import MeterReading from "./components/meterReading/index";
import TS from "./components/TS/index";
import Traffic from "./components/traffic/index";
import WaterAffairs from "./components/waterAffairs/index";
// import FixedPoint from "./components/fixedPoint/index";
// import Violations from "./components/violations/index";
// import River from "./components/river/index";
import AIIdentifier from "./components/AIIdentifier";
import IllegallyBuilt from './components/IllegallyBuilt/components/indexPC'
import Landuse from './components/IllegallyBuilt/components/indexOrth'
import Site from './components/IllegallyBuilt/components/indexSite.vue';
import TSMark from "./components/TS/components/TSMark";    // 变电站的标记
import Mark from "./components/mark";    // 非变电站的标记
import { permissionsMenu, getOrderMenuList } from './permissions'
import { mapMutations } from "vuex";
export default {
  name: "analyse-center",
  components: {
    // Defecting,
    // Thermometry,
    // MeterReading,
    TS,
    Traffic,
    WaterAffairs,
    // FixedPoint,
    // Violations,
    // River,
    AIIdentifier,
    IllegallyBuilt,
    Mark,
    TSMark,
    Landuse,
    Site
  },

  data() {
    return {
      tabList: [],
      typeId:'',
      activeName: "",
      redirectName: "",
      isShowAIIdentifier: false,
      identifierType: "defecting", // 当前识别的类型
      currentResult: [],
      refCurrentResult: {},
      timeStamp: null, // 当前识别的时间戳
      showTabList: [],
      showMark: false, // 展示标记
      currentMarkPhoto: {}, // 当前标记的照片
      isRefresh: false, // 是否刷新列表(关闭标记)
      changeModal: true,
      selectShow: true,
      btnData: [],
      selectTypeName: sessionStorage.getItem('typeName'), // 当前选中的类型名称
      tagList: [],  // 每tab的树状列表
      photoList: [],  // 同任务(右边的照片列表)的照片列表
      markCompontent: "mark",  // 标记的组件
      key: 0
    };
  },
  async mounted() {
    this.$store.commit('changeMappingToolPos',{top:'1.5rem', right:'0.8rem'});
    await this.$get(`sysUnitFunction/listUnitFunctionByUnitId/${localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')}`).then(
      (res) => {
        if (res.code == 20000) {
          this.btnData = res.param.list;
          //  数据改造
          let newArr = [];
          for (let i = 0; i < this.btnData.length; i++) {
            if (
              this.btnData[i].parentName &&
              this.btnData[i].parentName == "分析中台"
            ) {
              let permissionsList = [];
              this.btnData[i].sysFunctionEntities && this.btnData[i].sysFunctionEntities.forEach((item) => {
                if (item.active) {
                  let btnObj = this.findItem({key:'name',val:item.name})
                  permissionsList.push({
                    ...item,
                    ...btnObj
                  });
                }
              });
              // console.log(permissionsList);
              if (permissionsList.length) {
                newArr.push({
                  typeName: this.btnData[i].typeName,
                  sysFunctionEntities: permissionsList,
                });
              }
            }
          }
           // 按照固定顺序排序
          let orderList = getOrderMenuList(newArr)
          this.btnData = orderList;
          let typeName = this.$route.params.typeName || sessionStorage.getItem('typeName');
          let activeName  = this.$route.params.activeName || (sessionStorage.getItem('typeName') ? 'all' : '');
          // typeName是行业标签，activeName == all 的时候是代表在异常发现页面全选状态，不等于就是单选
          // 异常发现页面直接跳转过来
          if(typeName && activeName != 'all'){
            this.selectTypeName = typeName
            this.btnData.forEach(item=>{
              if(item.typeName == typeName){
                this.tabList = item.sysFunctionEntities
                this.showTabList = this.tabList.slice(0, 6);
                item.sysFunctionEntities.forEach(i=>{
                  if(i.name == activeName){
                    this.activeName = i.url
                    this.redirectName = i.redirect
                    this.typeId = i.idenValue
                  }
                })
              }
            })
          }else if(typeName && activeName == "all"){
            this.selectTypeName = typeName
            this.btnData.forEach(item=>{
              if(item.typeName == typeName){
                this.tabList = item.sysFunctionEntities
                this.showTabList = this.tabList.slice(0, 6);
                this.activeName = item.sysFunctionEntities[0].url
                this.redirectName = item.sysFunctionEntities[0].redirect
                this.typeId = item.sysFunctionEntities[0].idenValue
              }
            })
          }else{
            this.selectTypeName = this.btnData[0].typeName;
            this.tabList = this.btnData[0].sysFunctionEntities;
            this.activeName = this.btnData[0].sysFunctionEntities[0].url
            this.redirectName = this.btnData[0].sysFunctionEntities[0].redirect
            this.typeId = this.btnData[0].sysFunctionEntities[0].idenValue
            this.showTabList = this.tabList.slice(0, 6);
          }
        }
      }
    );
  },
  methods: {
    ...mapMutations(['changeMappingToolPos']),
    refresh() {
      if (this.key > 3) {
        return;
      }
      setTimeout(() => {
        this.key = this.key + 1;  
      }, 100);
    },
    // 返回到分析中台
    goAbnormalFind(){
      this.$router.push({ 
        name: "abnormal-find",
        params:{
          typeName:this.selectTypeName
        }
      });
    },
    selectChangeShow(){
      if(!this.tabList.length){
        return
      }
      this.selectShow = !this.selectShow
    },
    // 下拉选择
    selectItem(item){
      sessionStorage.setItem('typeName', item.typeName);
      this.btnData.forEach((t,i)=>{
        if(t.typeName == item.typeName){
          this.changeModal = false;
          this.selectShow = true
          this.selectTypeName = item.typeName
          this.tabList = this.btnData[i].sysFunctionEntities;
          this.showTabList = this.tabList.slice(0, 6);
          this.activeName = this.btnData[i].sysFunctionEntities[0].url
          this.redirectName = this.btnData[i].sysFunctionEntities[0].redirect
          this.typeId = this.btnData[i].sysFunctionEntities[0].idenValue
          this.$nextTick(() => {
            this.changeModal = true;
          });

        }
      })
    },
    // 匹配按钮
    findItem(obj) {
      for (let i = 0; i < permissionsMenu.length; i++) {
        let item = permissionsMenu[i];
        if (String(item[obj.key]) === String(obj.val)) {
          return item
        }
      }
      return null;
    },
    rollBtn(value) {
      if (value == "next") {
        if (
          this.tabList[this.tabList.length - 1].name ==
          this.showTabList[this.showTabList.length - 1].name
        ) {
          this.$message.info("已经是最后一个了", 2);
        } else {
          let i = null;
          this.tabList.forEach((item, index) => {
            if (
              item.name == this.showTabList[this.showTabList.length - 1].name
            ) {
              i = ++index;
            }
          });
          this.showTabList.shift();
          this.showTabList.push(this.tabList[i]);
        }
      } else {
        if (this.tabList[0].name == this.showTabList[0].name) {
          this.$message.info("已经是最前面一个了", 2);
        } else {
          let i = null;
          this.tabList.forEach((item, index) => {
            if (item.name == this.showTabList[0].name) {
              i = --index;
            }
          });
          this.showTabList.pop();
          this.showTabList.unshift(this.tabList[i]);
        }
      }
    },
    changePhoto(list, ref) {
      if (ref) {
        this.refCurrentResult = list;
      } else {
        this.currentResult = list;
      }
    },
    // 模块切换
    checkActive(item) {
      this.changeModal = false;
      this.activeName = item.url;
      this.redirectName = item.redirect;
      this.typeId = item.idenValue
      this.$nextTick(() => {
        this.changeModal = true;
      });
    },
    handleClick(tab, event) {
      this.activeName = tab.name;
    },
    showAIIdentifier(type, timeStamp) {
      this.isShowAIIdentifier = true;
      this.identifierType = type;
      this.timeStamp = timeStamp;
    },
    closeAIIdentifier() {
      this.isShowAIIdentifier = false;
    },
    // 标记
    setMark(currentPhoto, list, photoList){
      if(this.typeId === 0 || this.typeId === 1 || this.typeId === 2) {
        this.markCompontent = "TSMark"
      } else {
        this.markCompontent = "Mark"
      }
      this.$nextTick(()=>{
        this.showMark = true
        this.currentMarkPhoto = currentPhoto
        this.tagList = list
        this.isRefresh = false
        this.photoList = photoList
      })
    },
    // 关闭标记
    hideMark(refresh = false){
      this.isRefresh = refresh
      this.showMark = false
      this.tagList = []
      this.currentMarkPhoto = {}
    }
  },
};
</script>

<style lang="scss" scoped>
.system-setup-containers {
  height: calc(100% - 0.64rem);
  @include bgUrl("/img/", "/center_bgc.png");
  background-repeat: no-repeat;
  background-size: cover;
  padding-bottom: 0.5rem;
  padding-top: 0.64rem;
  .content {
    width: 100%;
    height: 100%;
    position: relative;
    // box-sizing: border-box;
    .content-left-bg,
    .content-right-bg {
      width: 5.06rem;
      height: calc(100% - 0.16rem);
      position: absolute;
      left: 0.08rem;
      top: 0.08rem;
    }
    .content-right-bg {
      left: auto;
      right: 0.08rem;
    }
    .module-box {
      width: 100%;
      height: 0.7rem;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 0 0.3rem;
      box-sizing: border-box;
      position: relative;
    }
    .module-select {
      width: 3.2rem;
      height: 0.48rem;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 0.18rem;
      color: #fff;
      @include bgUrl("./image/", "/industry_select_bg.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      margin-top: 0.1rem;
      cursor: pointer;
      .go-back{
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: .22rem;
        height: .2rem;
        font-size: .14rem;
        @include fontColor("mainColor");
        &::before{
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }
      .select-triangle {
        width: 0.14rem;
        height: 0.14rem;
        position: absolute;
        right: 0.38rem;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(16, 255, 242, 0.2);
        @include borderSolid(0.01rem, "op6MainColor");
        display: flex;
        justify-content: center;
        align-items: center;
      }
      .select-content {
        width: 86%;
        padding: 5px;
        // height: 2.5rem;
        position: absolute;
        top: 0.75rem;
        left: 50%;
        transform: translateX(-50%);
        box-sizing: border-box;
        background-color: rgba(5, 29, 40, 0.6);
        @include borderSolid(0.01rem, "op6MainColor");
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        z-index: 3;
        .select-item {
          width: 100%;
          height: 0.4rem;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
          // margin: .08rem 0;
          z-index: 2;
          &:hover {
            @include backgroundColor("op2MainColor");
          }
        }
        .select-active {
          @include backgroundColor("op2MainColor");
        }
        img {
          width: 100%;
        }
        .select-top-bg,
        .select-bottom-bg {
          position: absolute;
          top: -0.2rem;
          left: 0;
        }
        .select-bottom-bg {
          top: auto;
          bottom: -0.2rem;
        }
      }
      .select-show {
        height: 0 !important;
        overflow: hidden;
        display: none;
      }
    }
    .module-swith {
      flex: 1;
      width: 0;
      height: 0.48rem;
      @include bgUrl("./image/", "/btn_border.png");
      background-repeat: no-repeat;
      background-size: cover;
      margin-top: 0.1rem;
      margin-left: 0.08rem;
      display: flex;
      justify-content: center;
      align-items: center;
      .arrow-left,
      .arrow-right {
        width: 0.2rem;
        height: 0.22rem;
        cursor: pointer;
      }
      .arrow-left {
        margin-right: 0.15rem;
      }
      .arrow-right {
        margin-left: 0.15rem;
      }
      .swith-btn {
        width: 58%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        .btn {
          width: 1.2rem;
          height: 0.32rem;
          @include bgUrl("./image/", "/btn_no_active.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          color: #fff;
          font-size: 0.15rem;
          cursor: pointer;
          margin: 0px 0.08rem;
        }
        .btn-active {
          @include bgUrl("./image/", "/btn_active.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          @include fontColor("mainColor");
        }
      }
    }
    .content-component {
      height: calc(100% - 0.9rem);
      padding: 0rem 0.28rem 0 0.28rem;
      position: relative;
    }
  }
  /deep/ .el-table {
    max-height: 8.2rem;
    overflow: auto;
    color: rgba(255, 255, 255, 0.8);
    background-color: transparent;
    &::-webkit-scrollbar {
      width: 0.05rem;
      height: 0.4rem;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 0.1rem;
      @include backgroundColor("op2MainColor");
    }
    &::-webkit-scrollbar-track {
      opacity: 0;
    }
    thead {
      color: rgba(255, 255, 255, 0.8);
      @include backgroundColor("op1MainColor");
      th,
      tr {
        @include backgroundColor("op04MainColor")
      }
    }
    tbody {
      th{
        @include backgroundColor("op1MainColor");
      }
      tr {
        background-color: transparent !important;
      }
      .el-table__row {
        &:hover {
          > td {
            @include backgroundColor("op04MainColor")
          }
        }
      }
    }
  }

  /deep/.el-table--border,
  /deep/.el-table--group {
    @include borderSolid(1px, "op1MainColor");
    border-bottom: none;
  }
  /deep/.el-table--border {
    td,
    th {
      @include borderSolidRight(1px, "op1MainColor");
      @include borderSolidBottom(1px, "op1MainColor");
    }
    &::after,
    &::before {
      background-color: transparent;
    }
  }

  /deep/.el-table__empty-block {
    @include borderSolidBottom(1px, "op1MainColor");
  }

  /deep/.el-checkbox__inner {
    @include borderColor("op6MainColor");
    background-color: transparent;
  }

  /deep/.el-checkbox__input.is-checked .el-checkbox__inner,
  /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
    @include backgroundColor("mainColor");
    @include borderColor("op6MainColor");
    &::after {
      border-color: #000;
    }
  }
  /deep/.el-checkbox__input.is-checked + .el-checkbox__label {
    color: #fff;
  }

  /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
    &::before {
      background-color: #000;
    }
  }

  /deep/.el-checkbox__input.is-focus .el-checkbox__inner {
    @include borderColor("op6MainColor");
  }

  /deep/.el-input {
    background-color: transparent !important;
    .el-input__inner {
      color: rgba(255, 255, 255, 1);
      @include borderSolid(1px, "op4MainColor");
      background-color: transparent !important;
    }
  }

  /deep/.el-textarea {
    background-color: transparent !important;
    .el-textarea__inner {
      color: rgba(255, 255, 255, 1);
      @include borderSolid(1px, "op4MainColor");
      background-color: transparent !important;
    }
  }

  /deep/ .el-pagination {
    float: right;
    margin-top: 20px;
    background-color: #051d28;
    .el-pager {
      li {
        color: rgba(255, 255, 255, 0.8);
        background-color: transparent;
        &:hover {
          @include fontColor("mainColor");
        }
      }
      .active {
        @include fontColor("mainColor");
      }
    }
    .btn-prev,
    .btn-next {
      background-color: transparent;
      color: rgba(255, 255, 255, 0.8);
      &:hover {
        @include fontColor("mainColor");
      }
    }
  }
  /deep/.el-dialog {
    background-color: #051d28;
    .el-dialog__header {
      @include borderSolidBottom(1px, "op4MainColor");
      > span {
        color: #fff;
      }
    }
  }

  /deep/.el-loading-mask {
    max-height: 8.2rem;
  }

  // /deep/.el-loading-spinner .path {
  //   stroke: #1CC1FF;
  // }
  /deep/ .el-button {
    font-size: 0.14rem;
    line-height: 0.1rem;
    background: none;
    // @include fontColor("op6MainColor");
    @include borderSolid(1px, "op4MainColor");
  }
  /deep/ .el-button--default {
      @include fontColor("mainColor");
  }
}
</style>