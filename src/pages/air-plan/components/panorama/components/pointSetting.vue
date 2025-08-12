<template>
  <div class="point-setting">
    <div v-if="curMode === 'VARIABLE_HEIGHT'">
      <span class="point-header">可变航高</span>
      <div class="point-content" v-if="pointSettingAry.length">
        <div class="point" v-for="(item, i) in pointSettingAry" :key="i">
          <span>航点{{ i + 1 }}：</span>
          <input
            class="pro-input"
            min="5"
            max="495"
            :value="item.curPos[2]"
            :maxlength="3"
            @change="(e) => handleInput(e, i)"
          />
        </div>
      </div>
      <div v-else class="no-point-tips">暂无航点</div>
    </div>
    <div v-else class="point-setting-tips">统一高度下不可编辑航点</div>
  </div>
</template>
<script>
export default {
  props: {
    curMode: String,
    pointSettingAry: Array
  },
  data() {
    return {
      // alt: 5,
      // pointAry: [...this.pointSettingAry],
    };
  },
  methods: {
    handleInput(e, index) {
      const { value } = e.target;
      const tempValue = Number(value);
      if (tempValue > 495) {
        e.target.value = 495;
        this.$set(this.pointSettingAry, index, {
          ...this.pointSettingAry[index],
          curPos: [
            this.pointSettingAry[index].curPos[0],
            this.pointSettingAry[index].curPos[1],
            495
          ]
        });
        this.$emit("handlePointInput", index);
        return;
      }

      if (tempValue < 5) {
        e.target.value = 5;
        this.$set(this.pointSettingAry, index, {
          ...this.pointSettingAry[index],
          curPos: [
            this.pointSettingAry[index].curPos[0],
            this.pointSettingAry[index].curPos[1],
            5
          ]
        });
        this.$emit("handlePointInput", index);
        return;
      }

      this.$set(this.pointSettingAry, index, {
        ...this.pointSettingAry[index],
        curPos: [
          this.pointSettingAry[index].curPos[0],
          this.pointSettingAry[index].curPos[1],
          tempValue
        ]
      });
      this.$emit("handlePointInput", index);
    }
  }
};
</script>
<style lang="scss" scoped>
.point-setting {
  .point-header {
    display: inline-block;
    margin-bottom: 0.08rem;
  }
  .point-content {
    display: flex;
    flex-wrap: wrap;
    .point {
      width: 50%;
      margin-bottom: 0.2rem;
    }
  }

  .pro-input {
    width: 0.48rem;
    padding: 0.04rem 0;
    margin-right: 0.1rem;
    text-align: center;
    @include borderSolid(1px, "op2MainColor");
    background: transparent;
    @include fontColor("mainColor");
    border-radius: 2px;
  }
}

.point-setting-tips,
.no-point-tips {
  text-align: center;
  @include fontColor("mainColor");
}
</style>