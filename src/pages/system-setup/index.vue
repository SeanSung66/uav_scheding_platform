<template>
  <div class="system-setup-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane
        v-for="(item, i) in tabList"
        :key="i"
        :label="item.name"
        :name="i.toString()"
        :lazy="true"
      >
        <div :is="item.url"></div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import AreaSetup from "./components/area-setup";
import UnitSetting from "./components/unit-setting";
import AccountManage from "./components/account-manage";
// import AuthorityManage from "./components/authority-manage";
import NestUser from "./components/nest-user";
import LayerManagement from "./components/layer-management";
import AirrouteManagement from "./components/airroute-management";
import TaskManage from './components/task-manage';
import FunctionConfig from './components/function-config';
import ThemeConfig from './components/theme-config';
import QuestionType from './components/question-type';
import AudioManage from './components/audio-manage';
import CpsUpdate from './components/cps-update';
import MapSetup from './components/map-setup';
import WeatherManagement from './components/weather-management';
import operationManage from './components/operation-manage'
import Maintenance from './components/maintenance';
import ElectronicFence from './components/electronic-fence';

export default {
  name: "system-setup",
  components: {
    AreaSetup,
    UnitSetting,
    AccountManage,
    NestUser,
    LayerManagement,
    FunctionConfig,
    AirrouteManagement,
    TaskManage,
    ThemeConfig,
    QuestionType,
    AudioManage,
    CpsUpdate,
    MapSetup,
    WeatherManagement,
    operationManage,
    Maintenance,
    ElectronicFence,
  },

  data() {
    return {
      tabList: [],
      activeName: "0",
    };
  },
  mounted() {
    this.tabList = JSON.parse(localStorage.getItem("subMenuAuth"));
    this.tabList.push(
        {
        createTime: "2020-12-22 19:18:52",
        createUserId: 1,
        deleted: false,
        id: 22,
        level: 1,
        modifyTime: "2020-12-22 19:18:52",
        name: "音频管理",
        parentId: 1,
        seq: 10,
        subMenuLists: null,
        type: null,
        url: "AudioManage"
      },
      {
        createTime: "2020-12-22 19:18:52",
        createUserId: 1,
        deleted: false,
        id: 22,
        level: 1,
        modifyTime: "2020-12-22 19:18:52",
        name: "地图参数",
        parentId: 1,
        seq: 10,
        subMenuLists: null,
        type: null,
        url: "MapSetup"
      },
      {
        createTime: "2021-08-24 19:18:52",
        createUserId: 1,
        deleted: false,
        id: 22,
        level: 1,
        modifyTime: "2020-12-22 19:18:52",
        name: "操作日志",
        parentId: 1,
        seq: 10,
        subMenuLists: null,
        type: null,
        url: "operationManage"
      },
      // {
      //   createTime: "2020-12-22 19:18:52",
      //   createUserId: 1,
      //   deleted: false,
      //   id: 22,
      //   level: 1,
      //   modifyTime: "2020-12-22 19:18:52",
      //   name: "系统更新",
      //   parentId: 1,
      //   seq: 10,
      //   subMenuLists: null,
      //   type: null,
      //   url: "CpsUpdate"
      // },
      // {
      //   createTime: "2020-12-22 19:18:52",
      //   createUserId: 1,
      //   deleted: false,
      //   id: 22,
      //   level: 1,
      //   modifyTime: "2020-12-22 19:18:52",
      //   name: "设备维保",
      //   parentId: 1,
      //   seq: 10,
      //   subMenuLists: null,
      //   type: null,
      //   url: "Maintenance"
      // },
      {
        createTime: "2021-09-22 14:08:00",
        createUserId: 1,
        deleted: false,
        id: 22,
        level: 1,
        modifyTime: "2020-12-22 19:18:52",
        name: "电子围栏",
        parentId: 1,
        seq: 10,
        subMenuLists: null,
        type: null,
        url: "ElectronicFence"
      },
    )
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    let weather = btnshow.filter(item => {
      return item.name == '天气管理'
    })[0];
    if (weather.active) {
      // this.tabList.push({
      //   createTime: "2020-12-22 19:18:52",
      //   createUserId: 1,
      //   deleted: false,
      //   id: 22,
      //   level: 1,
      //   modifyTime: "2020-12-22 19:18:52",
      //   name: "气象管理",
      //   parentId: 1,
      //   seq: 10,
      //   subMenuLists: null,
      //   type: null,
      //   url: "WeatherManagement"
      // })
    }
  },
  methods: {
    handleClick(tab, event) {
      // console.log(tab, event);
    },
  },
};
</script>

<style lang="scss">
button, input {
  background: none;
}
.system-setup-container {
  height: calc(100% - 0.64rem);
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
  // background-color: #051d28;
  padding-bottom: 0.5rem;
  padding-top: 0.64rem;
  .el-tabs {
    height: 100%;
  }
  .el-tabs__content {
    .el-tab-pane {
      height: 100%;
    }
  }
  .el-tabs__header {
    height: 0.4rem;
    margin: 0;
    z-index: 999;
    .el-tabs__nav-wrap {
      // background: #051d28;
      @include borderSolidTop(1px, "op2MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
      &::after {
        height: 0;
      }
      .el-tabs__nav-scroll {
        padding: 0 0.16rem;
        @include backgroundColor("op04MainColor");
        .el-tabs__nav {
          height: 0.4rem;
          padding-right: 0.4rem;
        }
        .el-tabs__active-bar {
          @include backgroundColor("mainColor");
        }
        .el-tabs__item {
          line-height: 0.4rem;
          // font-size: 0.14rem;
          // padding: 0 0.2rem;
          color: rgba(255, 255, 255, 0.8);
        }
        .is-active {
          @include fontColor("mainColor");
        }
      }
    }
  }
  .el-tabs__content {
    height: calc(100% - 0.4rem);
  }
  .el-button {
    // background-color: #051d28;
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
  .el-button--default {
    @include fontColor("mainColor");
  }

  .el-table {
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
      // background-color: #051d28;
      th,
      tr {
        @include backgroundColor("op04MainColor")
      }
    }
    tr {
        // background-color: #051d28;
        background-color: none;
      }
    tbody {
      th,
      tr {
        // background-color: #051d28;
        background-color: none;
      }
      .el-table__row {
        background: none !important;
        &:hover {
          > td {
            @include backgroundColor("op04MainColor")
          }
        }
      }
    }

  }

  .el-table--border,
  .el-table--group {
    @include borderSolid(1px, "op1MainColor");
    border-bottom: none;
  }
  .el-table--border {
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

  .el-table__empty-block {
    @include borderSolidBottom(1px, "op1MainColor");
  }

  .el-checkbox__inner,
  .el-checkbox__input.is-disabled .el-checkbox__inner {
    @include borderColor("op6MainColor");
    background-color: transparent;
  }

  .el-checkbox__input.is-checked .el-checkbox__inner,
  .el-checkbox__input.is-indeterminate .el-checkbox__inner {
    @include backgroundColor("mainColor");
    @include borderColor("op6MainColor");
    &::after {
      border-color: #000;
    }
  }
  .el-checkbox__input.is-checked + .el-checkbox__label {
    color: #fff;
  }

  .el-checkbox__input.is-indeterminate .el-checkbox__inner {
    &::before {
      background-color: #000;
    }
  }

  .el-checkbox__input.is-focus .el-checkbox__inner {
    @include borderColor("op6MainColor");
  }

  .el-input {
    // background-color: #051d28;
    .el-input__inner {
      color: rgba(255, 255, 255, 1);
      @include borderSolid(1px, "op2MainColor");
      // background-color: #051d28 !important;
    }
  }

  .el-textarea {
    // background-color: #051d28;
    .el-textarea__inner {
      color: rgba(255, 255, 255, 1);
      @include borderSolid(1px, "op2MainColor");
      // background-color: #051d28 !important;
    }
  }

  .el-pagination {
    float: right;
    margin-top: 20px;
    // background-color: #051d28;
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
  .el-dialog {
    // background-color: #051d28;
    .el-dialog__header {
      @include borderSolidBottom(1px, "op2MainColor");
      > span {
        color: #fff;
      }
    }
  }

  .el-loading-mask {
    max-height: 8.2rem;
  }

  // .el-loading-spinner .path {
  //   stroke: #1CC1FF;
  // }
}
.el-table th, .el-table tr {
  background-color: none !important;
}
</style>