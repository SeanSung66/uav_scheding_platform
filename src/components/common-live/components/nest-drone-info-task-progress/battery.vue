<template>
  <div class="battery-info" @click="battery">
    <img
      v-for="(itemed, b) in batteryList"
      :key="b"
      :src="batteryImg(itemed.state, itemed.percentage)"
      alt
    />
    <div class="battery-list" v-show="batteryHide">
      <ul v-for="(items, a) in batteryTop" :key="a">
        {{
          items
        }}
        <li
          v-for="(item, i) in batteryList"
          :key="i + '' + 'index'"
          v-show="a == 0"
        >
          0{{ item.index }}
        </li>
        <li 
          v-for="(item, b) in batteryList"
          :key="b + '' + 'percentage'"
          v-show="a == 1"
        >
          {{ item.percentage }}%
        </li>
        <li
          v-for="(item, c) in batteryList"
          :key="c + '' + 'state'"
          v-show="a == 2"
          :class="{
            blueStatus: item.state == '03',
            yellowStatus: item.state == '01',
          }"
        >
          {{ batteryStatus[item.state] }}
        </li>
        <li
          v-for="(item, d) in batteryList"
          :key="d + '' + 'voltage'"
          v-show="a == 3"
        >
          {{ item.voltage }}v
        </li>
      </ul>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    batteryList: {
      require: true,
      default: function () {
        return [];
      },
    },
  },
  data() {
    return {
      batteryHide: false,
      batteryTop: ["电池序列", "电量", "状态", "电压"],
      batteryStatus: {
        "02": "正常",
        "01": "充电中",
        "03": "使用中",
        "00": "正常",
      },
    };
  },
  // updated() {
  //   console.log(this.batteryList, 'batteryList');
  // },
  computed: {
    // itemed.state=='03'?'../../images/' + $store.state.themes + 'use_': '../../images/' + itemed.percentage==100?'100':itemed.percentage>=75&&itemed.percentage<100?'75':itemed.percentage<=50&&itemed.percentage>25?'50':'25') +
    batteryImg (){
      return function(state, percentage) {
        if(state == '03') {
          return require('../../images/' + this.$store.state.themes + '/use_persent.svg')
        } else {
          if(percentage == 100) {
            return require('../../images/100persent.svg')
          } else if(percentage >= 75 && percentage < 100) {
            return require('../../images/75persent.svg')
          } else if(percentage <= 50 && percentage > 25) {
            return require('../../images/50persent.svg')
          } else {
            return require('../../images/25persent.svg')
          }
        }
      }
    }
  },
  methods: {
    battery() {
      this.batteryHide = !this.batteryHide;
    },
  },
};
</script>
<style lang="scss" scoped>
// 电池信息
.battery-info {
  position: relative;
  height: 0.5rem;
  line-height: 0.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.14rem;
  img {
    margin-right: 0.2rem;
  }
  .battery-list {
    position: absolute;
    top: 0.2rem;
    left: 1.6rem;
    padding: 0.24rem;
    z-index: 99999;
    padding-right: 0.2rem;
    padding-left: 0.2rem;
    justify-content: space-between;
    box-sizing: border-box;
    display: flex;
    font-size: 0.16rem;
    width: 3.8rem;
    background: rgba(5, 29, 40, 1);
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    color: rgba(255, 255, 255, 1);
    font-family: Microsoft YaHei;
    font-weight: 400;
    ul,
    li {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    ul {
      text-align: center;
      width: 20%;
    }
    .blueStatus {
      @include fontColor("mainColor");
    }
    .yellowStatus {
      color: rgba(255, 221, 0, 1);
    }
  }
  .battery-info {
    .blueStatus {
      @include fillColor("mainColor");
    }
  }
}
</style>