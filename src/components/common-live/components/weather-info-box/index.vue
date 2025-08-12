<template>
  <div class="top-info-box">
    <div class="weather-info-box">
      <span :class="['weather-item', { 'danger': weatherInfo.speed > 9 }]">
        <span>
          <img
            src="./images/icon-speed.png"
            alt
          />
        </span>
        {{ weatherInfo.speed > 200 ? 'NA' : weatherInfo.speed }} m/s
      </span>
      <span class="weather-item">
        <span>
          <img
            src="./images/icon-direction.png"
            alt
          />
        </span>
        {{ windDirection }}
      </span>
      <span :class="['weather-item', { 'danger': weatherInfo.productType === 1 ? weatherInfo.rainsnow === 1 : weatherInfo.rainfall > 0 }]">
        <span>
          <img
            src="./images/icon-rainfall.png"
            alt
          />
        </span>
        {{getRainInfo}}
      </span>
      <span class="weather-item">
        <span>
          <img
            src="./images/icon-humidity.png"
            alt
          />
        </span>
        {{ weatherInfo.humidity > 200 ? 'NA' : weatherInfo.humidity }} %
      </span>
      <span class="weather-item">
        <span>
          <img
            src="./images/icon-temperature.png"
            alt
          />
        </span>
        {{ weatherInfo.temperature  > 200 ? 'NA' : weatherInfo.temperature  }} ℃
      </span>
      <span class="weather-item">
        <span>
          <img
            src="./images/icon-pressure.png"
            alt
          />
        </span>
        {{ weatherInfo.pressure > 2000  ?  'NA' : weatherInfo.pressure.toFixed(2) }} hPa
      </span>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    weatherInfo: {
      type: Object,
      default: function() {
        return {
          direction: 0, // 风向
          humidity: 0, // 湿度
          pressure: 0, // 气压
          rainfall: 0, // 雨量
          speed: 0, // 风速
          temperature: 0
        };
      }
    }
  },

  data() {
    return {};
  },
  methods: {
    cacalWeather(weather) {
      const weatherConfig = [
        "北",
        "东北",
        "东",
        "东南",
        "南",
        "西南",
        "西",
        "西北"
      ];
      const ind = Math.floor((weather + 22.5) / 45) % 8;
      return weatherConfig[ind];
    }
  },
  computed: {
    // 风向计算
    windDirection() {
      return this.cacalWeather(this.weatherInfo.direction);
    },
    getRainInfo() {
      const rainSnowMap = ["无", "雨"];
      return this.weatherInfo.productType === 1
        ? rainSnowMap[this.weatherInfo.rainsnow]
        : `${this.weatherInfo.rainfall} mm`;
    }
  },
};
</script>

<style lang="scss" scoped>
.top-info-box {
  width: 100%;
  height: 0.64rem;
  display: flex;
  justify-content: center;
  position: absolute;
  top: 0.64rem;
  left: 0;
  background: linear-gradient(
    180deg,
    rgba(5, 29, 40, 0.6) 0%,
    rgba(128, 128, 128, 0) 100%
  );
  z-index: 402;
  .weather-info-box {
    display: flex;
    margin-top: 0.08rem;
    height: 0.32rem;
    line-height: 0.32rem;
    .weather-item {
      width: 1.2rem;
      font-size: 0.12rem;
      white-space: nowrap;
      text-align: center;
      color: #fff;
      position: relative;
      &.danger {
        color: red;
      }
      > span {
        position: relative;
        top: 0.03rem;
      }
      &::after {
        content: "";
        position: absolute;
        right: 0;
        top: 0.09rem;
        width: 0.01rem;
        height: 0.14rem;
        background: rgba(255, 255, 255, 0.4);
      }
      &:last-child {
        &::after {
          display: none;
        }
      }
    }
  }
}
</style>