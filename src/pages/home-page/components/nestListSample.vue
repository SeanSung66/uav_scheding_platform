<template>
  <div id="nestlist" :class="['list-container', {'sort_list_none': showSortList.length}, {'hide': !showList}]" @mouseenter="handleMouseenter" @mouseleave="handleMouseLeave">
    <div class="list-item" v-for="(nest, i) in showSortList" :key="i">
      <div class="list-item-icon">
        <img v-if="nest.type == 'drone'" src="../../../components/nest-list/components/nest-area-list/images/icon_drone.png" alt="">
        <img v-else :src="require(`../../../components/nest-list/components/nest-area-list/images/icon_${getnestIcon(nest.nestType)}.png`)">
      </div>
      <div class="list-item-name" @click="clickNest(nest)">
        <span :title="nest.nestName">{{nest.nestName}}</span>
      </div>
      <!-- <div class="list-item-locate" @click="locateNest(nest)">
        <img :src="require(`../img/${$store.state.themes}/locate.svg`)" alt="">
      </div> -->
    </div>
  </div>
</template>

<script>
export default {
  props: {
    nestList: {
      type: Array,
      default: () => []
    },
  },
  watch: {
    nestList(val, oldVal) {
      if (val.length == oldVal.length) return;
      let list = [...val];
      let reg = /[a-zA-Z0-9]/;
      // 首字排序
      list.sort((a,b)=>{
        let x = a.nestName.trim()[0], y = b.nestName.trim()[0];
        if (reg.test(x) || reg.test(y)) {
          return x > y ? 1 : x < y ? -1 : 0;
        } else {
          return x.localeCompare(y)
        }
      })
      this.sortList = list
    },
  },
  data() {
    return {
      sortList: [],
      showList: false,
      activeStatus: 0,
      showSortList: []
    }
  },
  methods: {
    getnestIcon(nestType) {
      let icon = "mini"
      if(nestType === 0) {
        icon = "sit"
      } else if(nestType === 2) {
        icon = "M300"
      } else if(nestType === 3) {
        icon = "jianyi"
      } else{
        icon = "mini"
      }
      return icon;
    },
    clickNest(nest) {
      this.$emit("clickNest", nest);
    },
    locateNest(nest) {
      this.$emit("locateNest", nest);
    },
    show() {
      this.hideTimer && clearTimeout(this.hideTimer);
      this.showList = true;
    },
    hide() {
      this.hideTimer = setTimeout(() => {
        this.showList = false;
      }, 200);
    },
    handleMouseenter() {
      this.show();
    },
    handleMouseLeave() {
      this.hide();
    },
    changeShow(show, offsetLeft, status) {
      if (show) {
        this.activeStatus = status;
        this.showSortList = this.sortList.filter((item)=> {
          return item.nestStatus == this.activeStatus
        })
        this.show();
        document.getElementById("nestlist").style.left = `${offsetLeft}px`;
      } else {
        this.hide();
      }
    }
  },
}
</script>

<style lang="scss" scoped>
.list-container {
  position: absolute;
  bottom: 1.2rem;
  left: 0;
  width: 2.2rem;
  max-height: 2.67rem;
  padding: 0.08rem 0.08rem 0 0.08rem;
  display: flex;
  flex-direction: column;
  overflow-y: scroll;
  box-sizing: border-box;
  border-radius: 4px;
  transition: all cubic-bezier(0, 0, 0.2, 1) 0.2s;
  z-index: 999999;
  &.hide {
    width: 1rem;
    max-height: 0;
    padding: 0;
  }
  .list-item {
    min-height: 0.29rem;
    padding: 0 0.08rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-radius: 2px;
    border: 1px solid transparent;
    cursor: default;
    &-icon {
      width: 0.16rem;
      height: 0.16rem;
      img {
        width: 0.16rem;
        height: 0.16rem;
      }
    }
    &-name {
      width: 1.38rem;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      cursor: pointer;
    }
    &-locate {
      width: 0.18rem;
      height: 0.18rem;
      cursor: pointer;
      img {
        width: 0.18rem;
        height: 0.18rem;
      }
    }
  }
  .list-item:hover {
    @include borderSolid(1px, "op4MainColor");
    @include backgroundColor("op1MainColor");
  }
  .list-item {
    margin-bottom: 0.08rem;
  }
}
.sort_list_none{
  background: rgba(5,29,40,0.8);
}
</style>