<template>
  <StatusLinkWrap>
    <li
      v-for="(item, i) in stationLinkStatusMap"
      :key="i"
    >
      <el-tooltip
        :content="
                    typeof item.tips === 'object'
                        ? item.tips.get(item.value)
                        : `${item.tips}${item.value}%`
                "
        effect="dark"
        placement="top"
      >
        <div :class="[`dcdm-info_station_status_link_item_${i + 1}`]">
          <span
            v-if="item.type === 'linkPoint'"
            :class="[
                            'dcdm-info_station_status_link_item_marking',
                            item.value === 1 && 'link',
                        ]"
          />

          <el-progress
            v-else-if="item.type === 'linkSlider'"
            :percentage="Number(item.value) < 0 ? 0 : Number(item.value)"
            :text-inside="true"
            :color="item.value >= 80 ? '#ef2100' : '#3ac932'"
          ></el-progress>
          <SignalLink
            v-else
            signalType="5G"
          />
        </div>
      </el-tooltip>
    </li>
    <el-tooltip
      effect="dark"
      placement="top"
      v-if="nestInfo.nestType == 0 || nestInfo.nestType == 2"
    >
      <div slot="content" v-if="nestInfo.nestType == 2">
        <div class="m300Battery" 
          v-for="(item, index) in nestAircraftInfoDto.nestInfoDto &&
          nestAircraftInfoDto.nestInfoDto.batteryList"
          :key="index">
            <span>{{item.batteryInfoList[0].percentage}}%</span>;
            <span>{{item.batteryInfoList[1].percentage}}%</span>
        </div>
      </div>
      <div slot="content" v-if="nestInfo.nestType == 0">
        <div class="battery" 
          v-for="(item, index) in nestAircraftInfoDto.nestInfoDto &&
          nestAircraftInfoDto.nestInfoDto.batteryList"
          :key="index">
            <span>{{item.percentage}}%</span>
        </div>
      </div>
      <div class="homeBettery">
        <img src="../../../image/bettery.svg" alt="">
        <div class="batteryList" v-if="nestInfo.nestType == 0">
          <div class="battery" 
            v-for="(item, index) in nestAircraftInfoDto.nestInfoDto &&
            nestAircraftInfoDto.nestInfoDto.batteryList"
            :key="index">
            <div class="electricity"
              :style="{'width':`${item.percentage}%`}"
              :class="{
                highBattery: item.percentage == 100,
                middleBattery: item.percentage < 100 && item.percentage > 20,
                lowBattery: item.percentage <= 20,
              }"></div>
          </div>
        </div>
        <div class="batteryList" v-if="nestInfo.nestType == 2">
          <div class="m300Battery" 
            v-for="(item, index) in nestAircraftInfoDto.nestInfoDto &&
            nestAircraftInfoDto.nestInfoDto.batteryList"
            :key="index">
            <div class="battery"
              v-for="(item1, index1) in item.batteryInfoList"
              :key="index1"
              >
              <div class="electricity"
              :style="{'width':`${item1.percentage}%`}"
              :class="{
                highBattery: item1.percentage == 100,
                middleBattery: item1.percentage < 100 && item1.percentage > 20,
                lowBattery: item1.percentage <= 20,
              }"></div>
            </div>
          </div>
        </div>
      </div>
    </el-tooltip>
  </StatusLinkWrap>
</template>

<script>
import StatusLinkWrap from "../common/StatusLinkWrap";
import SignalLink from "../common/SignalLink.vue";

export default {
  components: {
    StatusLinkWrap,
    SignalLink
  },
  props: {
    stationLinkStatusMap: {
      type: Array,
      default: () => []
    },
    nestAircraftInfoDto: {
      type: Object,
      default() {
        return {};
      },
    },
    nestInfo: {
      type: Object,
      default() {
        return {};
      },
    },
  }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

@for $i from 1 through 6 {
  .dcdm-info_station_status_link_item_#{$i} {
    position: relative;
    @include baseIconStyle;
    margin-right: pxToRem(16px);
    margin-top: pxToRem(2px);
    @include baseIconImage((-223px) + ($i * -32px), -32px);
    &:nth-child(5) {
      margin-right: pxToRem(23px);
    }
  }
  .dcdm-info_station_status_link_item_marking {
    position: absolute;
    right: 0;
    bottom: 0;
    @include baseIconStyle(7px, 7px);
    border-radius: 50%;
    background: $baseErrorColor;
  }
  .link {
    background: $baseSuccessColor;
  }
}

.el-progress {
  position: relative;
  right: pxToRem(-12px);
  top: pxToRem(2px);
  transform: rotateZ(-90deg);
}

/deep/.el-progress-bar__outer {
  height: pxToRem(4px) !important;
}

/deep/.el-progress-bar__innerText {
  display: none;
}
.homeBettery{
  display: flex;
  align-items: center;
  height: .34rem;
  img{
    width: .18rem;
    height: .18rem;
  }
  .batteryList{
    height: .16rem;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    .battery{
      width: .1rem;
      height: .02rem;
      border-radius: .01rem;
      .electricity{
        height: 100%;
      }
    }
    .m300Battery{
      width: .22rem;
      height: .02rem;
      display: flex;
      justify-content: space-between;
      .battery{
        width: .1rem;
        height: 100%;
        border-radius: .01rem;
        background-color: rgba($color: #000000, $alpha: .5);
        .electricity{
          height: 100%;
        }
      }
    }
    .highBattery {
      background-color: #3AC932;
    }
    .middleBattery {
      background-color: #fff;
    }
    .lowBattery {
      background-color: #F12F0D;
    }
  }
}
</style>