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
        <el-select
          v-model="form.unitValue"
          placeholder="请选择单位"
          :loading="unitLoading"
          @focus.stop="handleUnitFocus"
        >
          <el-option
            v-for="item in unitOptions"
            :key="item.uuid"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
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
      <el-form-item>
        <el-input
          v-model="form.levelName"
          placeholder="请选择行政单位"
          @focus="isShowAreaDropdown = true"
        />
        <!-- @blur="isShowAreaDropdown = false" -->
      </el-form-item>
    </el-form>
    <div>
      <el-button size="small" class="serach" @click="search">查询</el-button>
      <el-button size="small" class="reset" @click="reset">重置</el-button>
    </div>
    <div
      class="area-dropdown-mask"
      v-if="isShowAreaDropdown"
      @click="isShowAreaDropdown = false"
    >
      <div class="area-dropdown">
        <div class="area-dropdown-selected-level">
          <h4>已选地区：</h4>
          <span>{{ provinceName }}</span>
          <span v-if="cityName"> > </span>
          <span v-if="cityName">{{ cityName }}</span>
          <span v-if="areaName"> > </span>
          <span v-if="areaName">{{ areaName }}</span>
        </div>
        <div class="area-dropdown-province">
          <h4>省份/地区：</h4>
          <span
            v-for="(item, i) in levelOptions"
            :key="i"
            :class="{ active: item.code === provinceCode }"
            @click.stop="handleProvince(item.code, item.name)"
            >{{ item.name }}</span
          >
        </div>
        <div class="area-dropdown-city" v-if="levelCityOptions.length">
          <h4>城市：</h4>
          <span
            v-for="(item, i) in levelCityOptions"
            :key="i"
            :class="{ active: item.code === cityCode }"
            @click.stop="handleCity(item.code, item.name)"
            >{{ item.name }}</span
          >
        </div>
        <div class="area-dropdown-area" v-if="levelAreaOptions.length">
          <h4>县/区：</h4>
          <span
            v-for="(item, i) in levelAreaOptions"
            :key="i"
            :class="{ active: item.code === areaCode }"
            @click.stop="handleArea(item.code, item.name)"
            >{{ item.name }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import levelJson from "../../level.json";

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
        levelName: "",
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
    },
  },
  methods: {
    async handleUnitFocus() {
      this.isShowAreaDropdown = false;
      if (this.unitOptions.length) return;
      this.unitLoading = true;
      try {
        const res = await this.$post(
          "/sysUnit/listSysUnitBy",
          {
            pageSize: 999,
            pageNo: 1
          },
          { "Content-type": "application/json" }
        );
        if (res.code === 20000) {
          this.unitLoading = false;
          this.unitOptions = res.param.sysUnitEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        console.log(e);
        this.unitLoading = false;
        this.$message.error("获取单位列表错误");
      }
    },
    search() {
      this.$emit("handle-search", this.form);
    },
    reset() {
      Object.keys(this.form).forEach((item) => {
        this.form[item] = "";
      });
      this.$emit("handle-reset");
    },
    handleLevel(code, name, type) {
      this[type + "Code"] = code;
      this[type + "Name"] = name;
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
        this.form.levelName = [this.provinceName, this.cityName, this.areaName]
          .filter((item) => item)
          .join("/");
        this.form.level = [
          this.provinceCode,
          this.cityCode,
          this.areaCode,
        ].filter((item) => item);
      }
    },
    handleCity(code, name) {
      this.handleLevel(code, name, "city");
      this.areaCode = "";
      this.areaName = "";
    },
    handleArea(code, name) {
      this.handleLevel(code, name, "area");
      this.isShowAreaDropdown = false;
      this.form.levelName = [this.provinceName, this.cityName, this.areaName]
        .filter((item) => item)
        .join("/");
      this.form.level = [
        this.provinceCode,
        this.cityCode,
        this.areaCode,
      ].filter((item) => item);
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

  .el-select {
    // margin-right: 0.16rem;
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
      .area-dropdown-selected-province {
      }
      .area-dropdown-selected-city {
      }
      .area-dropdown-selected-area {
      }
    }
  }
}
</style>