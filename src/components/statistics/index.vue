<!--
 * @Author: Physioa
 * @LastEditors: Physioa
-->
<template>
  <div :class="['inspection_statistics', $store.state.themes == 'blue' ? 'bg-blue' : 'bg-green']">
    <div class="statistics_item">
      <div class="img-bg">
        <slot name="img-left"></slot>
      </div>
      <div :class="['info', {'animation': animation}]">
        <div class="info-title">{{statisticsData[0].title}}</div>
        <div class="info-value">
          <span v-if="statisticsData[0].value == 0 && vague">＜</span>
          <div class="total_value">
            <ElectronicDigitalNumber :number="statisticsData[0].value == 0 && vague ? 1 : statisticsData[0].value"></ElectronicDigitalNumber>
          </div>
          <!-- <div class="change_value">
            <span>{{Math.abs(statisticsData[0].change)}}</span>
          </div>
          <div :class="statisticsData[0].change > 0 ? 'increase' : statisticsData[0].change == 0 ? 'equal' : 'decrease'"></div> -->
        </div>
      </div>
    </div>
    <div class="statistics_item">
      <div class="img-bg">
        <slot name="img-right"></slot>
      </div>
      <div :class="['info', {'animation': animation}]">
        <div class="info-title">{{statisticsData[1].title}}</div>
        <div class="info-value">
          <span v-if="statisticsData[1].value == 0 && vague">＜</span>
          <div class="total_value">
            <ElectronicDigitalNumber :number="statisticsData[1].value == 0 && vague ? 1 : statisticsData[1].value"></ElectronicDigitalNumber>
          </div>
          <!-- <div class="change_value">
            <span>{{Math.abs(statisticsData[1].change)}}</span>
          </div>
          <div :class="statisticsData[1].change > 0 ? 'increase' : statisticsData[1].change == 0 ? 'equal' : 'decrease'"></div> -->
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import ElectronicDigitalNumber from '@/components/electronic-digital-number';

export default {
  props: {
    statisticsData: Array,
    animation: {
      type: Boolean,
      default: false,
    },
    vague: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    ElectronicDigitalNumber,
  },
}
</script>

<style lang="scss" scoped>
.inspection_statistics {
  width: 100%;
  height: 0.7rem;
  padding: 0.12rem 0.16rem;
  display: flex;
  justify-content: space-between;
  box-sizing: border-box;
  user-select: none;
  &.bg-blue {
    background: linear-gradient(180.25deg, rgba(28,193,255,0.1) 0%, rgba(28,193,255,0.2) 100%);
  }
  &.bg-green {
    background: linear-gradient(180.25deg, rgba(17, 255, 241, 0.1) 0%, rgba(17, 255, 241, 0.2) 100%);
  }
  .statistics_item {
    width: 1.64rem;
    display: flex;
    .img-bg {
      width: 0.46rem;
      height: 0.46rem;
      margin-right: 0.16rem;
      display: flex;
      border-radius: 2px;
      @include backgroundColor("op1MainColor");
      img {
        width: 0.24rem;
        height: 0.24rem;
        margin: auto;
      }
    }
    .info {
      width: 1.18rem;
      display: flex;
      flex-direction: column;
      &.animation {
        .info-title {
          animation: spin 4s linear infinite normal;
        }
        .info-value {
          animation: spin 4s linear infinite normal;
        }
      }
      .info-title {
        color: rgba(255,255,255,0.6);
        font-size: 0.14rem;
        overflow: hidden;
      }
      .info-value {
        display: flex;
        align-items: center;
        .total_value {
          margin-right: 0.16rem;
          color: rgba(255,255,255,1);
          font-size: 0.24rem;
          font-weight: normal;
          font-family: "Digital-7 Italic";
        }
        .change_value {
          margin-right: 0.08rem;
          color: rgba(255,255,255,0.6);
          font-size: 0.12rem;
          font-weight: 400;
        }
        .increase {
          width: 0;
          height: 0;
          border-left: 0.05rem solid transparent;
          border-right: 0.05rem solid transparent;
          border-bottom: 0.06rem solid #3AC932;
        }
        .decrease {
          width: 0;
          height: 0;
          border-left: 0.05rem solid transparent;
          border-right: 0.05rem solid transparent;
          border-top: 0.06rem solid red;
        }
        .equal {
          width: 0.08rem;
          height: 0.02rem;
          background: rgba(196,196,196,1);
        }
      }
      @keyframes spin {
        0% {
          -webkit-transform: rotateX(0deg);
        }
        80% {
          -webkit-transform: rotateX(0deg);
        }
        95% {
          -webkit-transform: rotateX(180deg);
        }
        100% {
          -webkit-transform: rotateX(360deg);
        }
      }
    }
  }
}
</style>