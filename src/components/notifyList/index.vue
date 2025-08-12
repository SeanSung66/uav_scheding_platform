<template>
  <div :class="['notify-main', {'move': movePosition}]">  
    <div id="notifyList" class="notify-list">
      <div :id="`notify_${i}`" class="notify-item" v-for="(item, i) in notifyList" :key="i" v-show="(hide && i == 0) || !hide">
        <div class="notify-top">
          <i class="el-icon-warning"></i>
          <div class="info">
            <span>{{item.info}}</span>
          </div>
          <div class="close-btn">
            <i class="el-icon-close" @click="remove(i)"></i>
          </div>
        </div>
        <div class="notify-bottom">
          <span>{{item.date}}</span>
        </div>
      </div>
    </div>
    <div class="collapse-container" v-if="notifyList.length > 1">
      <div :class="['collapse-btn', {'isactive': folded}]" @click="changeFold">
        <i class="el-icon-arrow-up"></i>
      </div>
    </div>

    <audio
      ref="audioPlayer"
      src="./audio/warnning.mp3"
    ></audio>
  </div>
</template>

<script>
export default {
  data() {
    return {
      folded: false,
      hide: false,
      movePosition: false,
      notifyList: [],
    }
  },
  methods: {
    // 告警
    notify({ info, date }) {
      this.warnning();
      this.notifyList.splice(0, 0, {
        info: info,
        date: date,
      })
      if (this.notifyList.length > 5) {
        this.notifyList.splice(-1, 1)
      }
      this.folded && this.$nextTick(() => {
        document.getElementById("notifyList").style.maxHeight = `${document.getElementById("notify_0").clientHeight/100 + 0.1}rem`;
      })
    },
    // 删除
    remove(index) {
      if (index) {
        this.notifyList.splice(index, 1)
      } else {
        this.notifyList.length && this.notifyList.splice(-1, 1)
      }
    },
    // 折叠列表
    changeFold() {
      this.folded = !this.folded;
      if (this.folded) {
        setTimeout(() => {
          this.hide = this.folded;
        }, 100);
      } else {
        this.hide = this.folded;
      }
      document.getElementById("notifyList").style.maxHeight = this.folded ? `${document.getElementById("notify_0").clientHeight/100 + 0.1}rem` : "";
    },
    changePosition(val) {
      this.movePosition = val; 
    },
    // 告警音频
    warnning() {
      let player = this.$refs.audioPlayer;
      player.play().then(() => {
        player.play()
      }).catch(()=> {})
      player.onended = function() {
        player.pause();
      };
    },
  },
  beforeDestroy() {
    this.$refs.audioPlayer.pause();
  },
}
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {
  width: 2px;
}
.notify-main {
  position: absolute;
  top: 0.5rem;
  right: 0.16rem;
  display: flex;
  flex-direction: column;
  transition: all cubic-bezier(0, 0, 0.2, 1) 0.2s;
  z-index: 99999;
  &.move {
    right: 1rem;
  }
  .notify-list {
    width: 2.45rem;
    padding-right: 0.05rem;
    max-height: 4rem;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    transition: all cubic-bezier(0, 0, 0.2, 1) 0.1s;
    .notify-item {
      padding: 0.08rem;
      border-radius: 4px;
      @include borderSolid(1px, "mainColor");
      background: rgba(5,29,40,0.8);
      .notify-top {
        display: flex;
        margin-bottom: 0.04rem;
        font-size: 0.14rem;
        .el-icon-warning {
          margin-top: 0.04rem;
          color: #F12F0D;
        }
        .info {
          width: 100%;
          margin: 0 0.08rem;
          color: #fff;
          line-height: 0.21rem;
          font-weight: 400;
        }
        .close-btn {
          .el-icon-close {
            color: #fff;
            cursor: pointer;
          }
          .el-icon-close:hover {
            @include fontColor("mainColor");
          }
        }
      }
      .notify-bottom {
        color: rgba(255,255,255,0.6);
        font-size: 0.12rem;
        font-weight: 400;
        text-align: end;
      }
    }
    .notify-item:not(:last-child) {
      margin-bottom: 0.08rem;
    }
  }
  .collapse-container {
    padding-right: 0.05rem;
    display: flex;
    justify-content: flex-end;
    .collapse-btn {
      width: 0.32rem;
      height: 0.16rem;
      margin-top: 0.08rem;
      display: flex;
      color: #fff;
      border-radius: 4px;
      @include borderSolid(1px, "op4MainColor");
      background: rgba(5,29,40,0.6);
      cursor: pointer;
      .el-icon-arrow-up {
        margin: auto;
      }
      &.isactive {
        margin-top: 0;
        transform: rotate(180deg);
      }
    }
    .collapse-btn:hover {
      @include fontColor("mainColor");
      @include borderSolid(1px, "op6MainColor");
      background: rgba(5,29,40,0.8);
    }
  }
}
</style>
