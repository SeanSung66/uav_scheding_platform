<template>
  <div class="P4R_battery_box" @click="batteryHidden = !batteryHidden">
    <div class="P4R_battery" 
      :class="{'use_battery':batteryList[index - 1] && batteryList[index - 1].state == '03',
        'charge_battery':batteryList[index - 1] && batteryList[index - 1].state == '01',
      }" 
      v-for="(index) in batteryOrder" 
      :key="index"
    >
      <div class="battery">
        <div class="battery_main">
          <div class="electricity" :style="{ width: `${batteryList[index - 1] && batteryList[index - 1].percentage}%` }"></div>
        </div>
        <div class="battery_right"></div>
      </div>
    </div>
    <P4RBateryTable
      v-show="!batteryHidden"
      :batteryList="batteryList"
      @handle-hidden-battery="handleHiddenBattery"
    ></P4RBateryTable>
  </div>
</template>

<script>
import P4RBateryTable from '../P4R-battery-table'
export default {
  props:{
    batteryList: {
      type: Array,
      default: () => []
    },
  },
  data(){
    return{
      batteryHidden:true,
      batteryOrder:[3,1,4,2]
    }
  },
  methods:{
    handleHiddenBattery(){
      this.batteryHidden = true
    }
  },
  components:{
    P4RBateryTable
  }
};
</script>

<style lang="scss" scoped>
.P4R_battery_box {
  display: flex;
  align-content: center;
  justify-content: center;
  flex-wrap: wrap;
  position: absolute;
  right: 0.14rem;
  width: 0.52rem;
  height: 0.36rem;
  border: 2px solid rgba(255, 255, 255, 0.60);
  background: rgba(255,255,255,0.2);
  border-radius: .02rem;
  box-sizing: border-box;
  .P4R_battery {
    display: flex;
    align-items: center;
    width: 0.18rem;
    margin: .02rem .02rem;
    .battery {
      position: relative;
      width: 0.18rem;
      height: 0.1rem;
      .battery_main {
        width: 0.16rem;
        height: 0.1rem;
        padding: 0.01rem;
        border: 1px solid #fff;
        border-radius: 0.02rem;
        box-sizing: border-box;
        .electricity {
          height: 100%;
          max-width: 100%;
          background-color: #fff;
        }
      }
      .battery_right {
        position: absolute;
        right: 0rem;
        top: 50%;
        transform: translateY(-50%);
        width: 0.02rem;
        height: 0.05rem;
        background-color: #fff;
        box-sizing: border-box;
      }
    }
  }
  .use_battery{
    .battery{
      .battery_main{
        @include borderSolid(1px, "op9MainColor");
        .electricity{
          @include backgroundColor("op9MainColor");
        }
      }
      .battery_right{
        @include backgroundColor("op9MainColor");
      }
    }
  }
  .charge_battery{
    .battery{
      .battery_main{
        border: 1px solid #3AC932;
        .electricity{
          background-color: #3AC932;
        }
      }
      .battery_right{
          background-color: #3AC932;
      }
    }
  }
}
</style>
<style lang="scss">
.battery_tooltip{
  margin-left: .1rem !important;
  padding: .05rem !important;
}
</style>