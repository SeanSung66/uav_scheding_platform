<template>
  <div class="control-simple-live">
    <div class="dcdm-live_main_shoot_mode">
      <ul class="dcdm-live_main_shoot_mode_wrap">
        <li
          v-for="(item, i) in shootMode"
          :key="i"
          :class="{
                            'dcdm-live_main_shoot_mode_wrap_active':
                                item.active,
                        }"
          @click="handleShootModeActive(i)"
        >
          {{ item.mode }}
        </li>
      </ul>
      <div class="dcdm-live_main_shoot_mode_slider">
        <div
          class="dcdm-live_main_shoot_mode_slider_rect"
          :style="{
                            transform: `translateX(${shootModeTransformWidth}%)`,
                        }"
        ></div>
      </div>
    </div>
    <CommonLive ref="simple" live-type="simple" />
  </div>
</template>

<script>
import { OtherHttp } from "../dispatch-center-desc/unit/http";
import CommonLive from "@/components/common-live";

export default {
  name: "control-simple-live",
  components: {
    CommonLive
  },
  data() {
    return {
      shootModeTransformWidth: 0,
      shootMode: [
        {
          mode: "可见光",
          active: true
        },
        {
          mode: "红外光",
          active: false
        },
        {
          mode: "双光混合",
          active: false
        }
      ]
    };
  },
  methods: {
    handleShootModeActive(index) {
      this.setShootModeActive(index);
    },
    async setShootModeActive(index) {
      const nestId = this.$refs.simple.data.id;
      const [err, { code, msg }] = await OtherHttp.nestM300SwitchCamera({
        nestId,
        model: index + 1
      });

      if (err || code !== 20000) {
        return this.$message.error(msg);
      }

      this.shootModeTransformWidth = index * 100;
      this.shootMode = this.shootMode.map((item, i) => ({
        ...item,
        active: i === index
      }));
      this.$message.success(msg);
    }
  }
};
</script>

<style lang="scss" scoped>
.control-simple-live {
  position: relative;
  height: 100%;
  .dcdm-live_main_shoot_mode {
    position: absolute;
    top: 1.18rem;
    left: 50%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 2rem;
    height: 0.25rem;
    margin-left: -1.04rem;
    padding: 0.04rem;
    border-radius: 0.16rem;
    background: rgba(5, 29, 40, 0.8);
    z-index: 300;
    cursor: pointer;
    &_wrap {
      display: flex;
      width: 100%;
      color: #fff;
      li {
        flex: 1;
        text-align: center;
        font-size: 0.14rem;
        z-index: 1;
      }
      &_active {
        transition: color 0.4s ease-in-out;
        color: #051d28;
      }
    }
    &_slider {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 0.04rem;
      &_rect {
        width: 33.333%;
        height: 0.24rem;
        line-height: 0.24rem;
        border-radius: 0.12rem;
        @include backgroundColor("mainColor");
        transition: transform 0.4s ease-in-out;
      }
    }
  }
}
</style>