<template>
  <div class="data-search">
    <el-form :inline="true" :model="form">
      <el-form-item>
        <el-input
          v-model="form.keywords"
          placeholder="请输入关键字"
          @focus="isShowAreaDropdown = false"
        />
      </el-form-item>
      
      <el-form-item>
        <el-date-picker
          v-model="form.dataValue"
          type="daterange"
          align="right"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          @focus="isShowAreaDropdown = false"
        >
        </el-date-picker>
      </el-form-item>
    </el-form>
    <div>
      <el-button size="small" class="serach" @click="search">查询</el-button>
      <el-button size="small" class="reset" @click="reset">重置</el-button>

      <button v-if="gridOrlist" @click="changeLayout" class="change_layout">
        <img style="height:15px;width:15px;border:none" src="../assets/pic/list.png"/>
      </button>
      <button v-else @click="changeLayout" class="change_layout">
        <img style="height:15px;width:15px;border:none" src="../assets/pic/menu.png"/>
      </button>

      <div class="sort">
        <el-dropdown trigger="click">
          <span class="el-dropdown-link">
            <img style="height:20px;width:20px;border:none" src="../assets/pic/group.png"/>
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item @click.native="sort(0)" :icon="this.orderField==0 ? 'el-icon-check' : ''">文件名</el-dropdown-item>
            <el-dropdown-item @click.native="sort(1)" :icon="this.orderField==1 ? 'el-icon-check' : ''">文件大小</el-dropdown-item>
            <el-dropdown-item @click.native="sort(2)" :icon="this.orderField==2 ? 'el-icon-check' : ''">修改时间</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>

<script>
import levelJson from "../assets/level.json";
import { mapMutations, mapState } from 'vuex';
export default {
  data() {
    return {
      isShowAreaDropdown: false,
      unitLoading: false,
      unitOptions: [],
      regionOptions: [],
      levelOptions: levelJson,
      levelCityOptions: [],
      levelAreaOptions: [],
      provinceName: "",
      cityName: "",
      areaName: "",
      provinceCode: null,
      cityCode: null,
      areaCode: null,
      form: {
        dataValue: "",
        unitValue: "",
        keywords: "",
        level: "",
      },
    };
  },
  watch: {
    provinceCode(nextValue) {
      // 110000 120000 310000 710000 810000 820000
      // console.log(nextValue);
      if (
        nextValue !== "110000" &&
        nextValue !== "120000" &&
        nextValue !== "310000"
      ) {
        this.levelCityOptions = this.levelOptions.find(
          (item) => item.code === nextValue
        ).children;
      } else {
        this.levelAreaOptions = this.levelOptions.find(
          (item) => item.code === nextValue
        ).children;
      }
    },
    cityCode(nextValue) {
      if (nextValue) {
        this.levelAreaOptions = this.levelCityOptions.find(
          (item) => item.code === nextValue
        ).children;
      }
    }
  },
  props: {
    gridOrlist: Boolean,
    orderField: Number,
  },
  methods: {
    search() {
      this.$emit("handle-search", this.form);
    },
    reset() {
      Object.keys(this.form).forEach((item) => {
        this.form[item] = "";
      });
      this.$emit("handle-reset");
    },
    handleProvince(code, name) {
      this.handleLevel(code, name, "province");
      this.levelAreaOptions = [];
      this.levelCityOptions = [];
      this.cityCode = "";
      this.cityName = "";
      this.areaCode = "";
      this.areaName = "";
      if (code === "710000" || code === "810000" || code === "820000") {
        this.isShowAreaDropdown = false;
      }
    },
    changeLayout(){
      // debugger
      this.$emit("change-layout",!this.gridOrlist);
    },
    sort(id){
      this.$emit("handle-sort", id);
    },
  },
};
</script>

<style lang="scss">
.data-search {
  position: relative;
  display: flex;
  align-items: center;
  padding-bottom: 0.16rem;
  margin-top: 0.16rem;
  .el-form-item {
    margin-bottom: 0;
  }

  .el-input {
    width: 2.4rem;
    margin: 0 0.16rem 0 0;
  }


  .el-date-editor {
    margin-right: 0.16rem;
    .el-range-input {
      color: #fff;
      background-color: transparent;
    }
    .el-range-separator {
      color: #606266;
    }
  }

  .el-input__inner {
    color: #fff;
    @include borderColor("op6MainColor");
    background-color: transparent;
  }

  .el-button {
    padding-left: 0.3rem;
    padding-right: 0.3rem;
    font-size: 0.14rem;
  }

  .serach,
  .reset {
    @include borderColor("mainColor");
  }

  .serach {
    color: #000;
    @include backgroundColor("mainColor");
  }

  .reset {
    @include fontColor("mainColor");
    background-color: transparent;
  }

  .change_layout {
    position: absolute;
    right: 0.5rem;
    top: 25%;
    border:none;
    outline:none;
    background:rgba(0,0,0,0);
  }

  .el-dropdown-link {
    cursor: pointer;
    color: #409EFF;
  }
  .el-icon-arrow-down {
    font-size: 12px;
  }

  .sort{
    position: absolute;
    right: 0.8rem;
    top: 20%;
    border:none;
    outline:none;
    background:rgba(0,0,0,0);
  }

  .area-dropdown-mask {
    position: absolute;
    top: 0.55rem;
    left: 0;
    width: 100%;
    height: 100vh;
    background-color: transparent;
    z-index: 888;
    .area-dropdown {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      min-height: 1.3rem;
      @include borderSolid(1px, "mainColor");
      background-color: #051d28;
      color: #fff;
      font-size: 0.14rem;
      z-index: 999;
      > div {
        margin: 0.16rem;
        > h4 {
          display: inline-block;
        }
        span {
          display: inline-block;
          margin-right: 0.15rem;
          margin-bottom: 0.15rem;
          cursor: pointer;
          &:hover {
            @include fontColor("mainColor");
          }
        }
        .active {
          @include fontColor("mainColor");
        }
      }
      .area-dropdown-selected-level {
        span {
          display: inline-block;
          @include fontColor("mainColor");
        }
      }
    }
  }
}
</style>