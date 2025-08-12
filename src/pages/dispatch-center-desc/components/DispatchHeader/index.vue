<template>
  <div class="dispatch-center-desc-header">
    <DispatchHeaderBack @click="handleBack" :concisionModal="concisionModal"/>
    <DispatchHeaderWeather :weather="weatherMap" />
    <DispatchHeaderNotification :warningText="combineWarnText" />
  </div>
</template>

<script>
import { weatherMap } from "../../unit/map";
import DispatchHeaderBack from "./DispatchHeaderBack";
import DispatchHeaderWeather from "./DispatchHeaderWeather";
import DispatchHeaderNotification from "./DispatchHeaderNotification";

export default {
  name: "DispatchHeader",
  props: {
    weatherInfo: {
      type: Object
    },
    diagnostics: {
      type: String
    },
    concisionModal: false
    // nestExecutingState: {
    //   type: Object
    // }
  },
  components: {
    DispatchHeaderBack,
    DispatchHeaderWeather,
    DispatchHeaderNotification
  },
  data() {
    return {
      weatherMap: []
    };
  },
  computed: {
    // warningText() {
    //   let errorMessage =
    //     this.nestExecutingState.errorDiagnosis &&
    //     this.nestExecutingState.errorDiagnosis.errorMessage;
    //   let solution =
    //     this.nestExecutingState.errorDiagnosis &&
    //     this.nestExecutingState.errorDiagnosis.solution;
    //   return errorMessage && solution ? errorMessage + solution : "";
    // },
    combineWarnText() {
      // let text = "";
      // if (this.warningText && this.diagnostics) {
      //   text = this.warningText + "   " + this.diagnostics;
      // } else if (this.warningText && !this.diagnostics) {
      //   text = this.warningText;
      // } else {
      //   text = this.diagnostics;
      // }
      return this.diagnostics;
    }
  },
  watch: {
    weatherInfo(nextValue) {
      if (nextValue) {
        this.weatherMap = weatherMap.map(item => {
          let tempValue;
          if (item.key === "direction") {
            tempValue = this.cacalWeather(nextValue[item.key]);
          } else if (item.key === "pressure") {
            tempValue = nextValue[item.key]
              ? nextValue[item.key].toFixed(2)
              : 0;
          } else if (item.key === 'rainfall') {
             const rainSnowMap = ["无", "雨"];
            tempValue = nextValue.productType === 1 ? rainSnowMap[nextValue.rainsnow] : nextValue.rainfall
            item.unit =  nextValue.productType === 1 ? '': item.unit;
          } else {
            tempValue = nextValue[item.key];
          }

          return {
            ...item,
            value: tempValue
          };
        });
      }
    }
  },
  methods: {
    handleBack() {
      this.$emit("handle-back");
    },
    cacalWeather(value) {
      const weatherConfig = [
        "北风",
        "东北风",
        "东风",
        "东南风",
        "南风",
        "西南风",
        "西风",
        "西北风"
      ];
      return weatherConfig[value];
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dispatch-center-desc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: pxToRem(32px);
  margin-bottom: .05rem;
  // @include borderSolidBottom(1px, "op2MainColor");
  @include backgroundColor("op1MainColor");
}
</style>