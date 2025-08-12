<!--
 * @Author: Physioa
 * @LastEditors: Physioa
-->
<template>
  <div class="number-container">
    <div :id="id" class="digits">
      <div class="one">
        <span class="d1"></span>
        <span class="d2"></span>
        <span class="d3"></span>
        <span class="d4"></span>
        <span class="d5"></span>
        <span class="d6"></span>
        <span class="d7"></span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    number: {
      type: Number,
      default: 0,
    }
  },
  watch: {
    number(val) {
      this.clocknum(val);
    }
  },
  data() {
    return {
      id: 'digits',
    }
  },
  methods: {
    clocknum(num = this.number) {
      let numList = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], digit_to_name = "zero one two three four five six seven eight nine".split(" ");
      let length = num > 10 ? 10 : num;
      let numberList = [], nameList = [];
      if (length < 10) {
        numberList = numList.splice(0, length+1)
      } else {
        for (let i = 0; i < length; i++) {
          let random = i == length-1 ? num : Math.floor(Math.random()*num);
          numberList.push(random);
        }
        numberList.sort((a, b) => {
          return a - b
        })
      }
      numberList.forEach(item => {

        let strarr = item.toString().split("");
        let list = [];
        for (let j = 0; j < strarr.length; j++) {
          list.push(digit_to_name[strarr[j]])
        }
        nameList.push(list)
      })
      if (nameList.length == 0) {
        nameList.push(['zero'])
      }
      nameList.length && this.updateNum(nameList);
      // console.log(num, numberList, nameList);return

      
      // let strarr = num.toString().split("");
      // let max = 0, numberList = [];
      // for (let i = 0; i < strarr.length; i++) {
      //   max = max < Number(strarr[i]) ? Number(strarr[i]) : max;
      // }
      // for (let i = 0; i <= max; i++) {
      //   let list = [];
      //   for (let j = 0; j < strarr.length; j++) {
      //     if (digit_to_name[strarr[j]] == ".") {
      //       list.push('dot')
      //     } else {
      //       list.push(strarr[j] > i ? digit_to_name[i] : digit_to_name[strarr[j]])
      //     }
      //   }
      //   numberList.push(list);
      // }
      // this.updateNum(numberList);

      // let html = "";
      // for (let i = 0; i < strarr.length; i++) {
      //   if (strarr[i] == ".") {
      //     html += '<div class="dot"></div>';
      //   } else {
      //     let classname = digit_to_name[strarr[i]];
      //     html +=
      //       `<div class="${classname}" style="${classname == 'one' ? 'width: 0.04rem; margin: 0;' : 'width: 0.14rem; margin: 0 0.02rem;'}">` +
      //       '<span class="d1"></span>' +
      //       '<span class="d2"></span>' +
      //       '<span class="d3"></span>' +
      //       '<span class="d4"></span>' +
      //       '<span class="d5"></span>' +
      //       '<span class="d6"></span>' +
      //       '<span class="d7"></span>' +
      //       "</div>";
      //   }
      // }
      // document.getElementById(this.id).innerHTML = html;
      // this.$forceUpdate();
    },
    updateNum(numberList, index = 0) {
      let html = "", list = numberList[index];
      list.forEach(item => {
        html +=
          `<div class="${item}" style="${item == 'one' ? 'width: 0.04rem; margin: 0;' : 'width: 0.14rem; margin: 0 0.02rem;'}">` +
          '<span class="d1"></span>' +
          '<span class="d2"></span>' +
          '<span class="d3"></span>' +
          '<span class="d4"></span>' +
          '<span class="d5"></span>' +
          '<span class="d6"></span>' +
          '<span class="d7"></span>' +
          "</div>";
      })
      document.getElementById(this.id) ? document.getElementById(this.id).innerHTML = html : '';

      if (index < numberList.length - 1) {
        setTimeout(() => {
          this.updateNum(numberList, index + 1);
        }, 300);
      }
    },
  },
  created() {
    this.id = this.id + (Math.random()*10000).toFixed(0);
  },
  mounted() {
    this.clocknum(this.number);
    this.LoopTimer = setInterval(this.clocknum, 20000);
  },
  destroyed() {
    this.LoopTimer && clearInterval(this.LoopTimer);
  },
};
</script>

<style lang="scss">
.number-container {
  text-align: center;
  .digits {
    display: flex;
  }
}
.digits div {
  text-align: left;
  position: relative;
  width: 0.14rem;
  height: 0.23rem;
  display: inline-block;
  margin: 0 0.02rem;
}
.number-container .digits div span {
  background-color: #fff;
  border-color: #fff;
}

.digits div span {
  opacity: 0;
  position: absolute;
  transition: all linear 0.3s;
}
.digits div span:before,
.digits div span:after {
  content: "";
  position: absolute;
  width: 0;
  height: 0;
  border: 0.02rem solid transparent;
}

.digits .d1 {
  height: 0.02rem;
  min-height: 1px;
  width: 0.08rem;
  top: 0;
  left: 0.03rem;
}
.digits .d1:before {
  border-width: 0 0.02rem 0.02rem 0;
  border-right-color: inherit;
  left: -0.02rem;
}
.digits .d1:after {
  border-width: 0 0 0.02rem 0.02rem;
  border-left-color: inherit;
  right: -0.02rem;
}

.digits .d2 {
  height: 0.02rem;
  min-height: 1px;
  width: 0.08rem;
  top: 0.115rem;
  left: 0.03rem;
}
.digits .d2:before {
  border-width: 0.015rem 0.02rem 0.01rem;
  border-right-color: inherit;
  left: -0.04rem;
}
.digits .d2:after {
  border-width: 0.015rem 0.02rem 0.01rem;
  border-left-color: inherit;
  right: -0.04rem;
}

.digits .d3 {
  height: 0.02rem;
  min-height: 1px;
  width: 0.08rem;
  top: 0.215rem;
  left: 0.03rem;
}
.digits .d3:before {
  border-width: 0.02rem 0.02rem 0 0;
  border-right-color: inherit;
  left: -0.02rem;
}
.digits .d3:after {
  border-width: 0.02rem 0 0 0.02rem;
  border-left-color: inherit;
  right: -0.02rem;
}

.digits .d4 {
  width: 0.02rem;
  min-width: 1px;
  height: 0.07rem;
  top: 0.03rem;
  left: 0;
}
.digits .d4:before {
  border-width: 0 0.02rem 0.02rem 0;
  border-bottom-color: inherit;
  top: -0.02rem;
}
.digits .d4:after {
  border-width: 0 0 0.02rem 0.02rem;
  border-left-color: inherit;
  bottom: -0.02rem;
}

.digits .d5 {
  width: 0.02rem;
  min-width: 1px;
  height: 0.07rem;
  top: 0.03rem;
  right: 0;
}
.digits .d5:before {
  border-width: 0 0 0.02rem 0.02rem;
  border-bottom-color: inherit;
  top: -0.02rem;
}
.digits .d5:after {
  border-width: 0.02rem 0 0 0.02rem;
  border-top-color: inherit;
  bottom: -0.02rem;
}

.digits .d6 {
  width: 0.02rem;
  min-width: 1px;
  height: 0.07rem;
  top: 0.145rem;
  left: 0;
}
.digits .d6:before {
  border-width: 0 0.02rem 0.02rem 0;
  border-bottom-color: inherit;
  top: -0.02rem;
}
.digits .d6:after {
  border-width: 0 0 0.02rem 0.02rem;
  border-left-color: inherit;
  bottom: -0.02rem;
}

.digits .d7 {
  width: 0.02rem;
  min-width: 1px;
  height: 0.07rem;
  top: 0.145rem;
  right: 0;
}
.digits .d7:before {
  border-width: 0 0 0.02rem 0.02rem;
  border-bottom-color: inherit;
  top: -0.02rem;
}
.digits .d7:after {
  border-width: 0.02rem 0 0 0.02rem;
  border-top-color: inherit;
  bottom: -0.02rem;
}

/* 1 */
.digits div.one .d5,
.digits div.one .d7 {
  opacity: 1;
}

/* 2 */
.digits div.two .d1,
.digits div.two .d5,
.digits div.two .d2,
.digits div.two .d6,
.digits div.two .d3 {
  opacity: 1;
}

/* 3 */
.digits div.three .d1,
.digits div.three .d5,
.digits div.three .d2,
.digits div.three .d7,
.digits div.three .d3 {
  opacity: 1;
}

/* 4 */
.digits div.four .d5,
.digits div.four .d2,
.digits div.four .d4,
.digits div.four .d7 {
  opacity: 1;
}

/* 5 */
.digits div.five .d1,
.digits div.five .d2,
.digits div.five .d4,
.digits div.five .d3,
.digits div.five .d7 {
  opacity: 1;
}

/* 6 */
.digits div.six .d1,
.digits div.six .d2,
.digits div.six .d4,
.digits div.six .d3,
.digits div.six .d6,
.digits div.six .d7 {
  opacity: 1;
}

/* 7 */
.digits div.seven .d1,
.digits div.seven .d5,
.digits div.seven .d7 {
  opacity: 1;
}

/* 8 */
.digits div.eight .d1,
.digits div.eight .d2,
.digits div.eight .d3,
.digits div.eight .d4,
.digits div.eight .d5,
.digits div.eight .d6,
.digits div.eight .d7 {
  opacity: 1;
}

/* 9 */
.digits div.nine .d1,
.digits div.nine .d2,
.digits div.nine .d3,
.digits div.nine .d4,
.digits div.nine .d5,
.digits div.nine .d7 {
  opacity: 1;
}

/* 0 */
.digits div.zero .d1,
.digits div.zero .d3,
.digits div.zero .d4,
.digits div.zero .d5,
.digits div.zero .d6,
.digits div.zero .d7 {
  opacity: 1;
}

/* dot */
.digits div.dot {
  width: 0.02rem;
  min-width: 1px;
}
.dot:after {
  width: 0.02rem;
  min-width: 1px;
  height: 0.02rem;
  min-height: 1px;
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  background-color: #fff;
}
</style>