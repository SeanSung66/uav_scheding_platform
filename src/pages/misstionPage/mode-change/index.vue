<template>
  <div class="mode_main">
    <div
      :class="['mode_item', {'active': curMode == item}]"
      v-for="(item, i) in modeList" :key="i"
      @click="onClick(item)"
      >
      <p>{{item}}</p>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    defaultMode: Number,
    modelListProps: Array
  },
  data() {
    return {
      // modeList: this.modelListProps || [1, 2, 3, 4, 5],
      curMode: 0,
      changeWidth: false
    }
  },
  computed: {
    modeList: function() {
      return (this.modelListProps && this.modelListProps.length > 0) ? this.modelListProps : [1, 2, 3, 4, 5];
    }
  },
  methods: {
    onClick(item) {
      this.curMode = item;
      this.$emit('click', item)
    }
  },
  mounted() {
    this.curMode = this.defaultMode;
    if(this.modeList.length>7){
      document.getElementsByClassName('mode_main')[0].style.width = '5rem';  
      document.getElementsByClassName('mode_container')[0].style.marginRight = '1rem';
      document.getElementsByClassName('mode_main')[0].style.justifyContent="space-around";
    } else if(this.modeList.length===1){
      document.getElementsByClassName('mode_main')[0].style.justifyContent="center";
      document.getElementsByClassName('mode_container')[0].style.margin = '0';
    } else{
      document.getElementsByClassName('mode_main')[0].style.width = '2.96rem';
      document.getElementsByClassName('mode_container')[0].style.margin = '0';
      document.getElementsByClassName('mode_main')[0].style.justifyContent="space-around";
    }
  },
  watch: {
    defaultMode(val) {
      if (this.curMode != val) {
        this.curMode = val
      }
    },
  },
}
</script>

<style lang="scss" scoped>
  .mode_main {
    display: flex;
    width: 2.96rem;
    justify-content: space-between;
    .mode_item {
      width: 0.4rem;
      height: 0.4rem;
      border-radius: 50%;
      font-size: 0.18rem;
      color: #FFFFFF;
      background: rgba(0, 0, 0, 0.6);
      line-height: 0.4rem;
      vertical-align: middle;
      text-align: center;
      cursor: pointer;
    }
    .active {
      color: #051D28;
      @include backgroundColor("op9MainColor");
    }
  }
  ::-webkit-scrollbar {
    display: block;
  }
</style>