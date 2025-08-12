<template>
  <CommonLive live-type="normal" />
</template>
<script>
import CommonLive from '@/components/common-live'
export default {
  name: "control-live",
  components: {
    CommonLive,
  },
};
</script>
<style lang="scss" scoped>
/deep/.el-message-box__message p{
  color: white;
}
.el-slider__button {
  width: 16px;
  height: 8px;
  @include backgroundColor("mainColor");
  border: 2px solid rgba(5, 29, 40, 1);
  opacity: 1;
  border-radius: 4px;
}
.el-slider__runway {
  background: rgba(255, 255, 255, 0.4);
}
.el-slider__bar {
  background: none;
}
.el-slider.is-vertical {
  right: -20%;
}
.list-complete-item {
  transition: all 1s;
  margin-right: 10px;
  margin-left: 26%;
  display: flex;
  align-items: center;
  position: relative;
  flex-direction: column;
  .list-complete-item-img {
    position: absolute;
    top: 0.06rem;
    right: -0.1rem;
    margin-left: 0.08rem;
    animation: rotateImg 2s linear infinite;
  }
  @keyframes rotateImg {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @-webkit-keyframes rotateImg {
    0% {
      -webkit-transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
    }
  }
}
.video-js .vjs-control-bar {
  display: none;
  z-index: 99999;
}
.danmu {
  width: 2rem;
  li:nth-child(1) {
    color: rgba(255, 255, 255, 0.4);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 14px;
    opacity: 0.4;
  }
  li:nth-child(2) {
    color: rgba(255, 255, 255, 0.7);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 16px;
    opacity: 0.7;
  }
  li:nth-child(3) {
    color: rgba(255, 255, 255, 1);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 20px;
  }
}
.list-complete-enter, .list-complete-leave-to
/* .list-complete-leave-active for below version 2.1.8 */ {
  opacity: 0;
  transform: translateY(30px);
}
.list-complete-leave-active {
  position: absolute;
}
.flip-list-move {
  transition: transform 1s;
}

//模态锟斤拷锟斤拷

.stopModel {
  background: rgba(5, 29, 40, 1);
  margin-top: 30vh !important;
  .el-button {
    background: none;
    margin-right: 0.1rem;
  }
  span {
    @include fontColor("mainColor");
  }
  .stopTop {
    display: flex;
    align-items: center;
    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
.control-live-box {
  height: 100%;
  position: relative;
  .btn_start_stop {
    display: flex;
    color: #fe3737;
  }
  .warn-info-box {
    position: absolute;
    right: 0;
    top: 0;
    z-index: 99999;
    margin-right: 0.15rem;
    .warning-box {
      width: 3.38rem;
      color: white;
      margin-top: 0.2rem;
      height: 0.8rem;
      box-sizing: border-box;
      background: linear-gradient(
        90deg,
        rgba(239, 33, 0, 0.4) 0%,
        rgba(120, 17, 0, 0.04) 100%
      );
      opacity: 1;
      border-radius: 2px;
      div:nth-child(1) {
        display: flex;
        align-items: center;
        margin-left: 0.4rem;
        padding-top: 0.1rem;
        margin-bottom: 0.1rem;
      }
      div:nth-child(2) {
        display: flex;
        align-items: center;
        margin-left: 0.4rem;
      }
      img {
        margin-left: 0.1rem;
      }
      .text1 {
        font-family: Microsoft YaHei;
        font-weight: 400;
        display: inline-block;
        position: relative;
        img {
          position: absolute;
          top: 0;
          left: -40%;
        }
      }
      .text2 {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
  //锟斤拷停锟斤拷锟斤拷锟斤拷钮
  .live-ope {
    // width: calc(2.32rem + 0.16rem);
    // height: 0.32rem;
    z-index: 99999;
    line-height: 0.32rem;
    position: absolute;
    bottom: 0.32rem;
    left: 50%;
    transform: translateX(-50%);
    background: #ccc;
    font-size: 0.14rem;
    font-weight: 400;
    display: flex;
    color: white;
    // justify-content: center;
    flex-direction: column;
    background: transparent;
    .start-stop {
      min-width: 1.1rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      cursor: pointer;
      border: 1px solid rgba(254, 55, 55, 0.6);
      border-radius: 0.04rem;
      margin-right: 0.16rem;
      .ope-icon {
        position: relative;
        top: 0.02rem;
        margin-right: 0.06rem;
      }
    }
    .finish-vehicle {
      min-width: 1.44rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      cursor: pointer;
      border: 1px solid rgba(254, 55, 55, 0.6);
      border-radius: 0.04rem;
      .ope-icon {
        position: relative;
        top: 0.02rem;
        margin-right: 0.06rem;
      }
    }
  }
  //锟斤拷锟斤拷同锟斤拷锟斤拷锟斤拷
  .sync-box{
    position: absolute;
    color: #fff;
    bottom: 0;
    left: 50%;
    transform: translate(-50%, -30%);
    width:5rem;
     z-index: 99999;
    background:rgba(5,29,40,0.8);
    opacity:1;
    z-index: 99999;
    box-sizing: border-box;
    .tip-text{
      margin-top: .16rem;
      padding-top: .05rem;
      padding-bottom: .1rem;
      display: flex;
      align-items: center;
    justify-content: center;
      font-size:14px;
      font-family:Microsoft YaHei;
      font-weight:400;
      line-height:19px;
      color:rgba(255,255,255,1);
      opacity:1;
      span{
        margin-left: .05rem;
        line-height: 19px;
        display: flex;
        align-items: center;
      }
    }
    .progress{
      margin: .12rem .4rem .16rem .4rem;
    }
    .el-progress-bar__outer{
          border-radius: 4px;
          background: rgba(255, 255, 255, 0.2);
    }
    .el-progress-bar__inner{
          border-radius: 4px;
    }
    .cancle-sync{
        display: flex;
      align-items: center;
    justify-content: center;
    font-size:14px;
    font-family:Microsoft YaHei;
    font-weight:400;
    line-height:19px;
    color:rgba(254,55,55,1);
    opacity:1;
    padding-bottom: .16rem;
    cursor: pointer;
    margin-top: .1rem;
    }
  }
  // 锟侥革拷锟叫伙拷锟斤拷图
  .live-map-outer-box {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    color: #fff;
    font-size: 0.2rem;
    // 锟斤拷锟斤拷锟斤拷z-2 锟斤拷锟斤拷z-2 锟斤拷锟斤拷锟叫憋拷锟斤拷锟斤拷锟斤拷钮z-2 锟揭诧拷锟斤拷锟絲-2 锟缴帮拷z-3
    // 锟斤拷锟斤拷图默锟斤拷z-1 锟斤拷锟斤拷锟斤拷图锟叫伙拷锟节诧拷小box z-2
    .bottom-contrl-room {
      position: absolute;
      bottom: 0.64rem;
      right: 0.32rem;
      width: 4.48rem;
      padding: 0.24rem;
      background: rgba(5, 29, 40, 1);
      @include borderSolid(1px, "op2MainColor");
      opacity: 1;
      box-sizing: border-box;
      z-index: 99999;
      .bottom-contrl-text {
        margin-bottom: 0.15rem;
      }
      .contrl_btn {
        padding: 0.06rem;
        cursor: pointer;
        @include borderSolid(1px, "op2MainColor");
        opacity: 1;
        background: none;
        @include fontColor("mainColor");
        border-radius: 2px;
        margin-right: 0.16rem;
        margin-bottom: 0.16rem;
        box-sizing: border-box;
      }
    }
    .clound-contrl-room {
      position: absolute;
      bottom: 0.1rem;
      right: 3.72rem;
      padding: 0.24rem;
      background: rgba(5, 29, 40, 0.6);
      @include borderSolid(1px, "op2MainColor");
      opacity: 1;
      box-sizing: border-box;
      z-index: 99999;
      .closed {
        width: .2rem;
        height: .2rem;
        border-radius: 50%;
        position: absolute;
        right: .05rem;
        top: -.1rem;
      }
      .closed:before {
        content: "";
        display: block;
        position: absolute;
        width: 90%;
        height: 1px;
        background: white;
        transform: rotate(45deg);
        -webkit-transform: rotate(45deg);
        top: .3rem;
        left: 5%;
      }
      .closed:after {
        content: "";
        display: block;
        position: absolute;
        width: 90%;
        height: 1px;
        background: white;
        transform: rotate(-45deg);
        -webkit-transform: rotate(-45deg);
        top:.3rem;
        left: 5%;
      }
      .clound-contrl-room-c {
        margin-top: 0.1rem;
        background: rgba(255, 255, 255, 0.1);
        opacity: 1;
        border-radius: 2px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .clound-contrl-room-t {
        margin-bottom: 0.1rem;
        margin-top: 0.1rem;
        display: flex;
        text-align: center;
        align-items: center;
        justify-content: center;
      }
    }
    .bottom-contrl {
      display: flex;
      align-items: center;
      position: absolute;
      bottom: 0.32rem;
      right: 0.32rem;
      z-index: 4000;
      cursor: pointer;
      img {
        margin-right: 0.1rem;
        cursor: pointer;
      }
      span {
        @include fontColor("mainColor");
        cursor: pointer;
        font-family: Microsoft YaHei;
        font-weight: 400;
        font-size: 0.14rem;
      }
    }
    //锟斤拷台锟斤拷锟斤拷
    .clound-contrl {
      display: flex;
      align-items: center;
      position: absolute;
      bottom: 0.32rem;
      right: 1.5rem;
      z-index: 4000;
      cursor: pointer;
      img {
        margin-right: 0.1rem;
        cursor: pointer;
      }
      span {
        @include fontColor("mainColor");
        cursor: pointer;
        font-family: Microsoft YaHei;
        font-weight: 400;
        font-size: 0.14rem;
      }
    }
    // 锟斤拷锟斤拷锟斤拷
    .nest-outer-live {
      background-size: 100% 100%;
      position: relative;
    }
    // 锟斤拷锟节硷拷锟�
    .nest-inner-live {
      position: relative;

      background-size: 100% 100%;
       .icon{
        width: .3rem;
        height: .3rem;
      }
    }
    .td-map-box{
      .icon{
        width: .3rem;
        height: .3rem;
      }
    }
    .zero-box{
      .icon{
        width: .5rem;
        height: .5rem;
      }
    }
    // 锟斤拷锟剿伙拷图锟斤拷
    .drone-live {
      z-index: 1;
       .icon{
        width: .3rem;
        height: .3rem;
      }
    }
    .live_text {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 9999;
      width: 100%;
      height: 100%;
      .reflash{
        position: absolute;
        bottom: .09rem;
        right: 0;
        img{
          margin-right: .09rem;
          cursor: pointer;
        }
      }
    }
    // 锟斤拷维锟斤拷图
    .td-map-box {
      overflow: hidden;
    }

    .zero-box {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      .live_text {
        display: none;
      }
    }
    .first-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 1.56rem;
      // background: #051D28;
      z-index: 402;
      cursor: pointer;
    }
    .second-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 3.52rem;
      background: #051d28;
      z-index: 402;
      cursor: pointer;
    }
    .third-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 5.48rem;
      background: #051d28;
      z-index: 402;
      cursor: pointer;
    }
  }
  // 锟较诧拷锟斤拷锟斤拷锟斤拷锟�
  .top-info-box {
    width: 100%;
    height: 0.64rem;
    position: absolute;
    top: 0;
    left: 0;
    background: linear-gradient(
      180deg,
      rgba(5, 29, 40, 0.6) 0%,
      rgba(128, 128, 128, 0) 100%
    );
    display: flex;
    justify-content: center;
    z-index: 402;
    .weather-info-box {
      margin-top: 0.08rem;
      height: 0.32rem;
      line-height: 0.32rem;
      display: flex;
      .weather-item {
        width: 1.2rem;
        font-size: 0.12rem;
        text-align: center;
        color: #fff;
        position: relative;
        &.danger {
          color: red;
        }
        > span {
          position: relative;
          top: 0.03rem;
        }
        &::after {
          content: "";
          position: absolute;
          right: 0;
          top: 0.09rem;
          width: 0.01rem;
          height: 0.14rem;
          background: rgba(255, 255, 255, 0.4);
        }
        &:last-child {
          &::after {
            display: none;
          }
        }
      }
    }
  }
  // 锟斤拷锟斤拷锟斤拷
  .left-info-box {
    width: 4.8rem;
    height: 100%;
    position: absolute;
    left: 0;
    background: linear-gradient(
      90deg,
      rgba(5, 29, 40, 0.9) 0%,
      rgba(59, 77, 79, 0.48) 75%,
      rgba(87, 102, 100, 0) 100%
    );
    top: 0;
    z-index: 402;
    // 锟斤拷锟斤拷
    .go-back-box {
      display: inline-block;
      width: 0.46rem;
      position: absolute;
      left: 0.16rem;
      top: 0.16rem;
      @include fontColor("mainColor");
      font-size: 0.14rem;
      font-weight: 300;
      position: relative;
      cursor: pointer;
      text-align: right;
      &:hover {
        font-weight: bold;
        &::before {
          @include borderSolidLeft(0.02rem, "mainColor");
          @include borderSolidTop(0.02rem, "mainColor");
        }
      }
      &::before {
        content: "";
        position: absolute;
        left: 0.02rem;
        top: 0.05rem;
        width: 0.08rem;
        height: 0.08rem;
        @include borderSolidLeft(0.01rem, "mainColor");
        @include borderSolidTop(0.01rem, "mainColor");
        transform: rotate(-45deg);
      }
    }
    .nest-drone-info-task-progress-box {
      position: absolute;
      left: 0.32rem;
      top: 0.56rem;
      width: 2.4rem;
      .nest-drone-info-box {
        // tab锟叫伙拷
        .nest-drone-tab {
          height: 0.24rem;
          line-height: 0.24rem;
          background: rgba(5, 29, 40, 0.4);
          @include fontColor("mainColor");
          display: flex;
          user-select: none;
          font-weight: 400;
          .tab {
            flex: 1;
            width: 1.2rem;
            text-align: center;
            height: 100%;
            cursor: pointer;
            transition: all linear 0.2s;
            &.active {
              transition: all linear 0.2s;
              @include backgroundColor("mainColor");
              color: #051d28;
            }
          }
        }
        // 锟斤拷锟斤拷锟斤拷锟斤拷锟较�
        .nest-info {
          // 锟斤拷锟斤拷锟斤拷锟斤拷
          .nest-name {
            font-size: 0.18rem;
            color: #fff;
            margin-top: 0.16rem;
          }
          // 锟斤拷锟斤拷锟较�
          .battery-info {
            position: relative;
            height: 0.5rem;
            line-height: 0.5rem;
            color: rgba(255, 255, 255, 0.6);
            font-size: 0.14rem;
            img {
              margin-right: 0.2rem;
            }
            .battery-list {
              position: absolute;
              top: 0.2rem;
              left: 1.6rem;
              padding: 0.24rem;
              padding-right: 0.2rem;
              padding-left: 0.2rem;
              justify-content: space-between;
              box-sizing: border-box;
              display: flex;
              font-size: 0.16rem;
              width: 3.8rem;
              background: rgba(5, 29, 40, 1);
              @include borderSolid(1px, "op2MainColor");
              opacity: 1;
              color: rgba(255, 255, 255, 1);
              font-family: Microsoft YaHei;
              font-weight: 400;
              ul,
              li {
                margin: 0;
                padding: 0;
                list-style: none;
              }
              ul {
                text-align: center;
                width: 20%;
              }
              .blueStatus {
                @include fontColor("mainColor");
              }
              .yellowStatus {
                color: rgba(255, 221, 0, 1);
              }
            }
            .battery-info {
              .blueStatus {
                @include fillColor("mainColor");
              }
            }
          }
          .nest-info-item-box {
            // display: flex;
            overflow: hidden;
            .nest-info-item {
              float: left;
              width: 1.2rem;
              height: 0.5rem;
              margin-bottom: 0.18rem;
              .info {
                font-size: 0.18rem;
                color: #fff;
                margin-bottom: 0.04rem;
              }
              .title {
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
              }
            }
          }
        }
        // 锟斤拷锟剿伙拷锟斤拷锟斤拷锟较�
        .drone-info {
          .drone-name {
            font-size: 0.18rem;
            color: #fff;
            margin-top: 0.16rem;
            margin-bottom: 0.16rem;
          }
          .drone-info-item-box {
            display: flex;
            flex-wrap: wrap;
            height: 4.2rem;
            overflow: auto;
            .drone-info-item {
              flex: 50%;
              float: left;
              width: 1.2rem;
              height: 0.5rem;
              margin-bottom: 0.18rem;
              .info {
                font-size: 0.18rem;
                color: #fff;
                margin-bottom: 0.04rem;
              }
              .title {
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
              }
            }
          }
        }
      }
      // 锟斤拷锟斤拷锟斤拷锟�
      .task-progress-box {
        width: 100%;
        .tp-title {
          height: 0.24rem;
          line-height: 0.24rem;
          text-indent: 0.08rem;
          color: #051d28;
          font-size: 0.14rem;
          @include backgroundColor("mainColor");
          user-select: none;
          font-weight: 400;
        }
        .task-progress-content {
          max-height: 2.5rem;
          overflow: auto;
          &::-webkit-scrollbar {
            width: 5px;
            height: 5px;
          }
          &::-webkit-scrollbar-thumb {
            border-radius: 5px;
            @include backgroundColor("op2MainColor");
          }
          .cur-task-title {
            font-size: 0.18rem;
            font-weight: 400;
            color: #fff;
            margin-top: 0.16rem;
            margin-bottom: 0.16rem;
            position: relative;
            .delete-current-task {
              display: inline-block;
              width: 0.16rem;
              height: 0.16rem;
              box-sizing: border-box;
              border: 0.02rem solid #fe3737;
              border-radius: 0.08rem;
              position: absolute;
              right: 0;
              top: 0.04rem;
              cursor: pointer;
              &::before {
                content: "";
                width: 0.1rem;
                height: 0.01rem;
                background: #fe3737;
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
              }
            }
          }
          .cur-task-progress {
            height: 0.56rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            .progress {
              flex: 1;
              .progress-num {
                color: #ffdd00;
                font-size: 0.18rem;
                font-weight: 400;
                margin-bottom: 0.06rem;
              }
              .progress-title {
                color: rgba(255, 255, 255, 0.6);
                font-size: 0.14rem;
                font-weight: 300;
              }
            }
            .fly-time {
              flex: 1;
              .fly-time-num {
                color: #ffdd00;
                font-size: 0.18rem;
                font-weight: 400;
                margin-bottom: 0.06rem;
              }
              .fly-time-title {
                color: rgba(255, 255, 255, 0.6);
                font-size: 0.14rem;
                font-weight: 300;
              }
            }
          }
          .cur-task-list {
            height: 0.4rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            color: #fff;
            background: rgba(5, 29, 40, 0.6);
            margin-top: 0.08rem;
            padding-left: 0.08rem;
            padding-right: 0.08rem;
            box-sizing: border-box;
            .task-name {
              font-size: 0.14rem;
              font-weight: 300;
              flex: 4;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
            .task-progress {
              font-size: 0.14rem;
              font-weight: 300;
              flex: 1;
            }
            .task-ope {
              flex: 2;
              text-align: right;
            }
          }
        }
        .no-task {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.14rem;
          margin-top: 0.16rem;
        }
      }
    }
  }
  // 锟斤拷锟斤拷锟叫憋拷锟斤拷锟斤拷锟斤拷钮
  .task-list-icon-box {
    position: absolute;
    bottom: 0.32rem;
    left: 0.32rem;
    @include fontColor("mainColor");
    font-weight: 400;
    font-size: 0.14rem;
    cursor: pointer;
    user-select: none;
    z-index: 402;
    span {
      position: relative;
      top: 0.03rem;
      margin-right: 0.02rem;
    }
  }
  // 锟揭诧拷锟斤拷锟皆斤拷锟斤拷锟斤拷锟�
  .right-live-box {
    width: 4.8rem;
    height: 100%;
    position: absolute;
    top: 0;
    right: 0;
    z-index: 402;
  }
  // 锟缴帮拷锟斤拷锟斤拷锟叫憋拷
  .task-list-box {
    width: 6.4rem;
    min-width: 640px;
    background: #051d28;
    font-size: 0.16rem;
    color: #fff;
    max-height: 80%;
    overflow: auto;
    z-index: 404;
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
    .header {
      height: 0.4rem;
      line-height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      display: flex;
      flex-direction: row-reverse;
      align-items: center;
      > span {
        display: inline-block;
        width: 0.24rem;
        text-align: center;
        height: 0.24rem;
        line-height: 0.24rem;
        cursor: pointer;
        margin-right: 0.08rem;
        @include fontColor("mainColor");
        user-select: none;
      }
    }
    .content {
      padding: 0.16rem 0.24rem;
      .el-input__inner {
        text-align: left;
        background: transparent;
        @include borderSolid(1px, "op2MainColor");
        border-radius: 0;
        color: #fff;
      }
      .el-input__suffix {
        display: flex;
        align-items: center;
        right: .2rem;
      }
      .task-list-item-box {
        .top {
          height: 0.8rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          .left {
            flex: 1;
            margin-right: 0.12rem;
            cursor: pointer;
            .title {
              font-size: 0.16rem;
              font-weight: 400;
              color: #fff;
              margin-bottom: 0.06rem;
              .task-item-arrow {
                display: inline-block;
                width: 0.06rem;
                height: 0.06rem;
                @include borderSolidTop(0.01rem, "mainColor");
                @include borderSolidLeft(0.01rem, "mainColor");
                transform: rotate(-135deg);
                position: relative;
                top: -0.05rem;
                left: 0.08rem;
                transition: all linear 0.2s;
                &.active {
                  transform: rotate(45deg);
                  top: -0.01rem;
                  left: 0.06rem;
                  transition: all linear 0.2s;
                }
              }
            }
            .remarks {
              font-size: 0.14rem;
              color: rgba(255, 255, 255, 0.6);
              font-weight: 400;
            }
          }
          .right {
            width: 1rem;
            text-align: right;
            .select-task-btn {
              display: inline-block;
              width: 0.88rem;
              text-align: center;
              height: 0.32rem;
              line-height: 0.32rem;
              @include borderSolid(1px, "op2MainColor");
              border-radius: 0.04rem;
              @include fontColor("mainColor");
              cursor: pointer;
              user-select: none;
            }
          }
        }
        .bottom {
          .list-title {
            height: 0.32rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.6);
            font-weight: 400;
            > div {
              flex: 1;
            }
          }
          .list-item {
            height: 0.32rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.14rem;
            color: #fff;
            font-weight: 400;
            > div {
              flex: 1;
            }
          }
        }
      }
    }
  }
  // 锟斤拷锟斤拷前锟斤拷锟�
  .fly-nest-pre-check {
    width: 6.4rem;
    box-sizing: border-box;
    padding: 0.16rem;
    // background: #051D28;
    background: rgba(5, 29, 40, 0.5);
    .check-item-box {
      font-size: 0.16rem;
      font-weight: 400;
      color: #fff;
      height: 0.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .icon-status {
        display: inline-block;
        text-align: left;
        width: 0.32rem;
        @keyframes rotate-ani {
          0% {
            transform: rotate(0);
          }
          50% {
            transform: rotate(180deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        img {
          width: 0.16rem;
          height: 0.16rem;
          &.active {
            animation: rotate-ani 0.8s infinite;
            -webkit-animation: rotate-ani 0.8s infinite;
          }
        }
      }
      .text {
        flex: 1;
      }
      .text-status {
        display: inline-block;
        width: 1.2rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
        &.danger {
          color: #ef2100;
        }
      }
    }
    .check-ope {
      width: 6.4rem;
      height: 0.48rem;
      @include borderSolidTop(0.01rem, "op6MainColor");
      position: relative;
      right: 0.16rem;
      top: 0.16rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .left {
        padding-left: 0.32rem;
        span {
          display: inline-block;
          width: 0.88rem;
          height: 0.32rem;
          line-height: 0.32rem;
          text-align: center;
          @include fontColor("mainColor");
          font-size: 0.14rem;
          font-weight: 400;
          @include borderSolid(0.01rem, "op6MainColor");
          border-radius: 0.04rem;
          cursor: pointer;
          user-select: none;
        }
      }
      .right {
        flex: 1;
        text-align: right;
        padding-right: 0.16rem;
        span {
          display: inline-block;
          width: 0.88rem;
          height: 0.32rem;
          line-height: 0.32rem;
          text-align: center;
          @include fontColor("mainColor");
          font-size: 0.14rem;
          font-weight: 400;
          @include borderSolid(0.01rem, "op6MainColor");
          border-radius: 0.04rem;
          margin-right: 0.16rem;
          cursor: pointer;
          user-select: none;
        }
      }
    }
  }
}
</style>