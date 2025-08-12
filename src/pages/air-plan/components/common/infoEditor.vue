<template>
  <div class="editor-main">
    <div class="set-input" v-show="item.show">
      <div class="pro-txt">
        <span>{{item.title}}</span>
        <span class="warning" 
          v-if="item.type==='deltaTime' && item.value>(item.range[1]-2)"
        >时间稍长注意安全</span>
        <span v-if="!item.haveSelect && !item.haveSlider" class="pro-txt-value" >{{item.sameValue}}{{item.unit}}</span>
      </div>
      <el-select
        v-model="item.selectValue"
        placeholder="请选择"
        :popper-append-to-body="false"
        popper-class="set-select"
        v-if="item.haveSelect"
        @change="changeSelect(item)"
        >
        <el-option
          v-for="option in item.option"
          :key="option.value"
          :label="option.label"
          :value="option.value"
          :disabled="option.disabled"
        ></el-option>
      </el-select>
    </div>
    <div class="set-progress" v-if="item.haveSlider" v-show="item.show">
      <div class="pro-div">
        <div class="pro-btn" @click="decrease(item)"><span>-</span></div>
        <el-slider
          v-model="item.value"
          :min="item.range[0]"
          :max="item.range[1]"
          :step="item.step ? item.step : 1"
          :disabled="item.disabled"
          :show-tooltip="false"
          @input="handleSliderInput(item)"
        >
        </el-slider>
        <div class="pro-btn" @click="increase(item)"><span>+</span></div>
        <div>
          <input
            v-model="item.inputValue"
            :maxlength="Math.max(item.range[0].toString().length, item.range[1].toString().length)"
            :disabled="item.disabled"
            class="pro-input"
            @input="handleInput(item)"
            @blur="changebulr(item)"
            @keyup.enter="changebulr(item)"
          />
          <span style="color: #fff">{{item.unit}}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: ['item'],
  model: {
    prop: 'item',
    event: 'change'
  },
  data() {
    return {
      firstRender: true,
      winWidth:document.documentElement.clientWidth,
    }
  },
  watch: {
      'winWidth':function (params) {
        this.resizeDOM()  
      }
  },
  updated(){
    this.resizeDOM()
  },
  methods: {
    // 选择器
    changeSelect(item) {
      this.$emit('change', item)
    },
    // 进度条
    handleSliderInput(item) {
      item.inputValue = Number(item.value);
      if (this.firstRender) {
        this.$forceUpdate();
        this.firstRender = false;
      }
      this.$emit('change', item)
    },
    // 输入框
    handleInput(item) {
      if (item.inputValue.toString().substr(item.inputValue.length - 1, 1) === '-') {
        item.range[0] < 0 ? item.inputValue = '-' : item.inputValue = 0
      }else {
        item.inputValue = Number(item.inputValue);
      }
    },
    changebulr(item) {
      if (item.inputValue === '-') {
        item.inputValue = 0
      }
      item.inputValue = item.inputValue > item.range[1] ? item.range[1] : item.inputValue;
      item.value = Number(item.inputValue);
      this.$emit('change', item)
    },
    //处理参数（-）
    decrease(item) {
      if (item.disabled) return;
      let value = item.value;
      // value == item.range[0] ? value = item.range[0] : value-- ;
      value == item.range[0] ? value = item.range[0] : 
        item.step ? value -= item.step : value--;
      item.value = value;
      item.inputValue = item.value;
      this.$emit('change', item)
    },
    //处理参数（+）
    increase(item) {
      if (item.disabled) return;
      let value = item.value;
      // value == item.range[1] ? value = item.range[1] : value++ ;
      value == item.range[1] ? value = item.range[1] : 
        item.step ? value += item.step : value++;
      item.value = value;
      item.inputValue = item.value;
      this.$emit('change', item)
    },
    resizeDOM(){
      try {
        // 循环多次
        // 获取右边编辑栏的总高度
        // 排除变电站
        let rightDOM;
        if(!document.getElementsByClassName('substation-main')[0]){
          if(document.getElementsByClassName('right-list')[0]){
            rightDOM = document.getElementsByClassName('right-list')[0];
            let allHeight = rightDOM.offsetHeight;
            // console.log("allHeight:", allHeight);
            // 结论 右边编辑栏的总高度：742 px; 
            // 判断右边编辑栏否有剩余空间
            // 获取setline // info-container, 本组件的父节点,
            let parentDOM = document.getElementsByClassName('editor-main')[0].parentNode.parentNode;
            if(parentDOM.style.display==='none'){
              return 
            }
            // console.log("setline height:",parentDOM.offsetHeight);
            for(let i=0;i<parentDOM.parentNode.children.length;i++){
              allHeight-= parentDOM.parentNode.children[i].offsetHeight;
            }
            let modeContainerDom = document.getElementsByClassName("mode_container")[0];
            if(modeContainerDom && modeContainerDom.parentNode == parentDOM.parentNode){
              allHeight+= modeContainerDom.offsetHeight;
            }
            // console.log("all height left:", allHeight);
            // setline 的新高度
            parentDOM.style.height = parentDOM.offsetHeight + allHeight-10 +'px';
            
          } else {
            rightDOM = document.getElementsByClassName('misstion-list')[0];
            let leftHeight = rightDOM.offsetHeight;
            for(let m=0;m<rightDOM.children.length;m++){
              leftHeight -= rightDOM.children[m].offsetHeight;
            }
            leftHeight -=document.getElementsByClassName('home-header')[0].offsetHeight;
            let tarDOM = document.getElementsByClassName('set-line')[0];
            tarDOM.style.height=tarDOM.offsetHeight + leftHeight - 15+ 'px';
          }
        } else{
          rightDOM = document.getElementsByClassName('substation-main')[0];
          let resHeight = rightDOM.offsetHeight;
          for(let j=0;j<rightDOM.children.length;j++){
            resHeight -= rightDOM.children[j].offsetHeight;
          }
          let tarDOM = document.getElementsByClassName('info-container')[0]
          tarDOM.style.height=tarDOM.offsetHeight + resHeight+ 'px';
        }
      } catch (e) {
        console.log(e);
      }
    }
  },
  mounted(){
    let _this = this;
    window.onresize = function(){ // 定义窗口大小变更通知事件
        _this.winWidth = document.documentElement.clientWidth; //窗口宽度
    };    
  },
}
</script>

<style lang="scss" scoped>
  .set-input {
    margin-bottom: 0.16rem;
    .pro-txt{
      user-select: none;
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 0.2rem;
      color: rgba(255, 255, 255, 1);
      .pro-txt-value {
        float: right;
      }
      .warning {
        margin-left: .1rem;
        color: #f00;
      }
    }
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 0.2rem;
      color: rgba(255, 255, 255, 1);
    }
    .plane-name {
      margin-top: 0.05rem;
      height: 0.32rem;
      display: flex;
      background: rgba(0, 198, 255, 0.1);
      @include borderSolid(1px, "op2MainColor");
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      span {
        font-size: 0.15rem;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
    }
    /deep/.el-select {
      @include borderSolid(1px, "op2MainColor");
      width: 99%;
      border-radius: 2px;
      margin-top: .05rem;
      height: 0.32rem;
      background: transparent;
      .el-input__icon {
        line-height: normal;
      }
      /deep/.el-input__inner {
        padding-left: 0.1rem;
        text-align: left;
        font-size: 0.15rem;
        height: 0.32rem;
        border-radius: 0;
        @include fontColor("mainColor");
        border: none;
        background: transparent;
        line-height: normal;
        @include borderColor("op6MainColor");
      }
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
    }
    .el-switch {
      margin-left: 0.16rem;
    }
  }
  //进度条
  .set-progress {
    // margin-bottom: .16rem;
    height: 0.32rem;
    /deep/.el-slider {
      width: 1.44rem;
      display: flex;
      
      align-items: center;
      .el-slider__runway{
        height: 4px;
        margin: 0 0;
      }
      .el-slider__runway.disabled .el-slider__bar {
        background-color: #C0C4CC;
      }
      .el-slider__button{
        width:.14rem;
        height:.14rem;
        background:rgba(255,255,255,1);
        @include borderSolid(1px, "mainColor");
        border-radius:50%;
        opacity:1;
      }
      .el-slider__bar{
        height: 4px;
        @include backgroundColor("mainColor");
        opacity:1;
      }
      .el-slider__button-wrapper{
        width: .14rem;
        height: .14rem;
        top: -6px;
      }
    }
    .pro-input {
      width: 0.48rem;
      margin-right: .1rem;
      text-align: center;
      @include borderSolid(1px, "op2MainColor");
      background: transparent;
      @include fontColor("mainColor");
      border-radius: 2px;
    }
    .pro-div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .pro-btn{
        cursor: pointer;
        user-select: none;
        width: .16rem;
        height: .16rem;
        @include backgroundColor("op2MainColor");
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 2px;
        font-size: 0.16rem;
        span{
          font-weight: 400;
          text-align: center;
          @include fontColor("mainColor");
        }
      }
      span {
        user-select: none;
      }
    }
  }
  .editor-main {
    /deep/.set-select {
      position: absolute;
      z-index: 1001;
      border-radius: 2px;
      background: rgba(5, 29, 40, 1);
      @include borderSolid(1px, "op2MainColor");
      // box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
      box-sizing: border-box;
      margin-top: 0.1rem;
      margin-left: -0.025rem;
      .el-select-dropdown{
        @include borderColor("op8MainColor");
      }
      .el-select-dropdown__item {
        color: rgba(255, 255, 255, 0.6);
        &.hover {
          background: none;
        }
        &.selected {
          @include fontColor("op8MainColor");
        }
      }
      .el-select-dropdown__item:hover {
        @include backgroundColor("op1MainColor");
      }
      .popper__arrow {
        display: none;
      }
    }
  }
  //选择器
</style>