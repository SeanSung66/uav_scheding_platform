<template>
  <div
    class="photo-div"
  >
    <div class="main">
      <img
        v-if="typeAction === 'thermometry'"
        class="thermometry-img"
        :src="pic + currentPhoto.sunUrl"
        :style="{ position: listShowStyle ? 'absolute' : 'static', width:  listShowStyle ? '0.96rem' : '2.4rem', height: listShowStyle ? '0.54rem' : '1.8rem', zIndex: listShowStyle ? '9' : 'auto' }"
        :alt="currentPhoto.name"
        @click="changeImage('odd')"
      />
      <div class="main-content">
        <div
          v-if="typeAction === 'meterReading' && currentPhoto.meterPhoto"
          class="meter-reading"
        >
          <span class="num" :title="getMeterNum">
            {{Math.floor(currentPhoto.meterNum * 1000) / 1000}}
            <template v-if="currentPhoto.meterNum1">
              ,{{getMeterNum1}}
            </template>
          </span>
          <img
            class="meter-reading-img"
            :src="currentPhoto.meterPhoto"
            :alt="currentPhoto.name"
            @click="changeImage"
          />
            <!-- @click="imageId = currentPhoto.id" -->
        </div>

        <div
          v-if="typeAction=== 'thermometry'"
          class="thermometry-value"
        >
          <span>max {{getMaxTemperature}}</span>
          <span>min {{getMinTemperature}}</span>
          <span>avg {{getAvgTemperature}}</span>
        </div>
        <img
          class="img"
          :style="{ width: listShowStyle ? '2.88rem' : '2.4rem', height: '1.8rem' }"
          :src="getImgUrl(currentPhoto)"
          :alt="currentPhoto.name"
          @click="changeImage"
        />
          <!-- @click="imageId = currentPhoto.id" -->
      </div>
    </div>

    <div style="position: absolute;  top: 0.04rem; right: 0.04rem;" v-if="getShowChangeStatus">
      <Dropdown
        :status="typeAction === 'defecting' ? currentPhoto.status : currentPhoto.flag"
        @handle-command="handleCommand"
      />
    </div>

  </div>
</template>

<script>
import Dropdown from "../dropdown.vue";

export default {
  props: {
    typeAction: {
      type: String,
      default: "defecting"
    },
    listShowStyle: {  // true：设备列表展示，false: 任务列表展示
      type: Boolean,
      default: false
    },
    currentPhoto: {
      type: Object,
      default: () => {}
    },
    photoList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    Dropdown
  },
  computed: {
    // 获取表计读数
    getMeterNum() {
      if(this.currentPhoto.meterNum && this.getMeterNum1) {
        return `${this.currentPhoto.meterNum},${this.getMeterNum1}`
      } else if(this.currentPhoto.meterNum && !this.getMeterNum1) {
        return this.currentPhoto.meterNum
      } else {
        return "无"
      }
    },
    getMeterNum1() {
      if(this.currentPhoto.meterType === "bjJ" || this.currentPhoto.meterType === "bjK") {
        return this.currentPhoto.meterNum1 ? "开" : "合"
      }
      if(typeof(this.currentPhoto.meterNum1) === "number") {
        return Math.floor(this.currentPhoto.meterNum1 * 1000) / 1000
      } else {
        return this.currentPhoto.meterNum1
      }
    },
    getImgUrl(item, ori) {
      return function(item, ori){
        if (ori) {
          // 有标记时，显示标记图
          // 放大的时候, 显示原图，不放大显示缩略图
          if(this.typeAction === 2) {
            return item.recordUrl
              ? this.pic + item.recordUrl
              : this.pic + item.photoUrl;
          } else if(this.typeAction === 1) {
            return item.photoUrl
              ? this.pic + item.photoUrl
              : this.pic + item.photoUrl;
          } else {
            return item.defectPhotoPath
              ? this.pic + item.defectPhotoPath
              : this.pic + item.photoUrl;
          }
        } else {
          if(this.typeAction === 2) {
            return item.recordUrl
              ? this.pic + item.recordUrl
              : this.pic + item.thumbnailUrl;
          } else if(this.typeAction === 1) {
            return item.thumbnailUrl
          } else {
            return item.defectPhotoThumbPath
              ? this.pic + item.defectPhotoThumbPath
              : this.pic + item.thumbnailUrl;
          }
        }
      }
    },
    getMaxTemperature() {
      if (typeof this.currentPhoto.maxTemperature !== "number") {
        return "无";
      }
      return this.currentPhoto.maxTemperature + "℃";
    },
    getMinTemperature() {
      if (typeof this.currentPhoto.minTemperature !== "number") {
        return "无";
      }
      return this.currentPhoto.minTemperature + "℃";
    },
    getAvgTemperature() {
      if (typeof this.currentPhoto.avgTemperature !== "number") {
        return "无";
      }
      return this.currentPhoto.avgTemperature + "℃";
    },
    // 是否显示状态修改按钮
    getShowChangeStatus() {
      return this.typeAction === "defecting" ? this.currentPhoto.status : this.currentPhoto.flag
    },
  },
  data() {
    return {
      imageId: null,
      pic: `http://${this.wsBaseUrl}`,
    };
  },
  methods: {
    handleCommand(command) {
      this.$emit("handle-command", command, [this.currentPhoto]);
    },
    changeImage(type) {
      if(!this.listShowStyle) {
        let index = 1
        let list = []
        if(this.typeAction === 'thermometry') {
          this.photoList.forEach((pItem, pIndex) => {
            if(pItem.id === this.currentPhoto.id) {
              index = pIndex
            }
            list.push({
              thumbnail: this.pic + pItem.sunUrl,
              source: this.pic + pItem.sunUrl
            })
            list.push({
              thumbnail: this.getImgUrl(pItem),
              source: this.getImgUrl(pItem, true)
            })
            list.push(this.getImgUrl(pItem, true))
          })
          // 红外有两张照片 odd为两张照片中的单数张
          index = type === 'odd' ? index * 2 : index * 2 + 1
        } else {
          list = this.photoList.map((pItem, pIndex) => {
            if(pItem.id === this.currentPhoto.id) {
              index = pIndex
            }
            return {
              thumbnail: this.getImgUrl(pItem),
              source: this.getImgUrl(pItem, true)
            }
          })
        }
        this.$emit("showBigImg", list, index)
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.photo-div {
  position: relative;
  box-sizing: border-box;
  cursor: pointer;
  .main {
    position: relative;
    display: flex;
    .main-content {
      position: relative;
      .thermometry-value {
        position: absolute;
        top: 0;
        left: 0;
        display: flex;
        flex-wrap: wrap;
        width: 0.72rem;
        height: 0.6rem;
        color: rgba(255, 255, 255, 0.8);
        background: rgba(5, 29, 40, 0.6);
        font-size: 0.12rem;
        span {
          display: inline-block;
          width: 0.72rem;
          text-align: center;
        }
      }
    }
    .thermometry-img {
      position: absolute;
      bottom: 0;
      left: 0;
      height: 0.54rem;
      width: 0.96rem;
    }
  }

  .meter-reading {
    position: absolute;
    top: 0;
    left: 0;
    width: 0.69rem;
    height: 0.89rem;
    display: flex;
    flex-wrap: wrap;
    padding: 0.04rem;
    background: rgba(5, 29, 40, 0.6);
    color: rgba(255, 255, 255, 0.8);
    z-index: 9;
    .num {
      display: inline-block;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .meter-reading-img {
      height: 0.66rem;
      width: 0.65rem;
    }
  }

  .img {
    height: 1.8rem;
  }
}
</style>