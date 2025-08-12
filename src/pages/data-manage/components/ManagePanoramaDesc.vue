<template>
  <div class="mask" @click.self="back">
    <div class="panorama-desc-container">
      <div
        id="panorama-desc-container-main"
        class="panorama-desc-container-main"
      ></div>
      <!-- <div class="panorama-desc-container-info">
        <h5 class="pdci__name">
          {{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].name
                        : paroramaInfo.name
                }}
        </h5>
        <div class="pdci__info">
          <span class="pdci__title">地区：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].regionName
                        : paroramaInfo.regionName
                }}</span>
        </div>
        <div class="pdci__info">
          <span class="pdci__title">时间：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].recordTime
                        : paroramaInfo.recordTime
                }}</span>
        </div>
        <div class="pdci__info">
          <span class="pdci__title">单位：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].unitName
                        : paroramaInfo.unitName
                }}</span>
        </div>
        <div class="pdci__info">
          <span class="pdci__title">经度：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].log
                        : paroramaInfo.log
                }}</span>
        </div>
        <div class="pdci__info">
          <span class="pdci__title">纬度：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].lat
                        : paroramaInfo.lat
                }}</span>
        </div>
        <div class="pdci__info">
          <span class="pdci__title">大小：</span>
          <span class="pdci__desc">{{
                    this.panosDescItems.length
                        ? this.panosDescItems[isSelected].zipSize
                        : paroramaInfo.zipSize
                }}</span>
        </div>
      </div> -->
      <div
        class="pdci__more__desc"
        v-if="panosDescItems.length"
      >
        <div class="pdci__more_desc__warp">
          <div
            v-for="(item, i) in panosDescItems"
            :key="i"
            :class="[
                        'pdci__more__desc__item',
                        isSelected === i
                            ? 'pdci__more_desc__item__selected'
                            : '',
                    ]"
            @click="handlePanoImg(item, i)"
          >
            <img :src="window.location.origin + item.thumbnailUrl" />
          </div>
        </div>
      </div>
      <!-- <div class="pdci__add__hotspot">
        <el-button
                class="pdci__add__btn"
                v-if="!isShowHotspotInput"
                @click="isShowHotspotInput = true"
                >标签</el-button
            >
        <div
          class="pdci__add__hotspot__main"
          v-if="isShowHotspotInput"
        >
          <div class="pdci__add__hotspot__title">
            <div class="pdci__hotspot__title_left">
              <h5 class="pdci__title">全景标签自定义</h5>
              <p class="pdci__desc">
                输入文案生成标签，标签支持拖拽自定义全景位置
              </p>
            </div>
            <div class="pdci__hotspot__title__right">
              <i
                class="el-icon-circle-plus-outline"
                @click="handleAddHotspotAry"
              ></i>
            </div>
          </div>
          <div
            class="pdci__add__hotspot__content"
            v-for="(item, i) in hotspotInfoAry"
            :key="i"
          >
            <el-input
              v-model="item.value"
              @input="(value) => (item.value = value)"
            />
            <el-button
              size="mini"
              @click="handleCreateHotspot(item.value, i)"
            >生成</el-button>
            <el-button
              size="mini"
              @click="handleDelHotspot(item.value, i)"
            >删除</el-button>
          </div>
          <div class="pdci__add__hotspot__btns">
            <el-button @click="cancelHotspot">取消</el-button>
            <el-button @click="saveHotspot">保存标签</el-button>
          </div>
        </div>
      </div> -->
      <!-- <div
        class="back"
        @click="back"
      >返回</div> -->
    </div>
  </div>

</template>

<script>
export default {
  props: {
    panosDescItems: Array,
    paroramaInfo: Object
  },
  data() {
    return {
      window: window,
      dialog: false,
      krpano: null,
      krTrackMouseId: null,
      isSelected: 0,
      hotspotInfoAry: [
        {
          value: ""
        }
      ],
      isShowHotspotInput: false
    };
  },
  created() {},
  mounted() {
    const xmlUrl = this.panosDescItems.length
      ? this.panosDescItems[0].xmlUrl || this.panosDescItems[0].keyUrl
      : this.paroramaInfo.xmlUrl || this.paroramaInfo.keyUrl;

    // const url = `http://42.194.134.148:8285` + xmlUrl;
    const url = window.location.origin + xmlUrl;
    window.embedpano({
      swf: url.replace(".xml", ".swf"),
      xml: "resources/panos/pano.xml",
      // xml: url,
      target: "panorama-desc-container-main",
      html5: "prefer",
      passQueryParameters: true,
      id: "krpanoLeftViewer",
      vars: {
        // 覆盖xml 中得变量
        panoId: url.replace(".xml", ".tiles"),
        side: "left",
        cubepathsidepostfix: "-L.tiles"
      },
      consolelog: true,
      onready: this.handleKrpanoOnReadyCb
    });
  },
  methods: {
    handlePanoImg(item, i) {
      this.isSelected = i;
      let xmlUrl = item.xmlUrl || item.keyUrl;
      // const url = "http://42.194.134.148:8285" + item.xmlUrl;
      const url = window.location.origin + xmlUrl;
      const panoId = url.replace(".xml", ".tiles");
      const xml = `
      <krpano syncother="true" onstart="ifnot(haveexternalinterface, error('ExternalInterface (Javascript Interface) not avaiable![br][br]Check your Flashplayer security settings:[br][br]                           http://krpano.com/docu/localusage/'));">
        <hotspot type="image" visible="true" name="hs_name" url="mark.jpg" ath="0.0" atv="0.0" distorted="true"></hotspot>
        <view hlookat="0" vlookat="0" fovtype="MFOV" fov="120" maxpixelzoom="2.0" fovmin="70" fovmax="140" limitview="auto" />
        <preview url="${panoId}/preview.jpg" />
        <image>
          <cube url="${panoId}/pano_%s.jpg" />
          <cube url="${panoId}/mobile/pano_%s.jpg" devices="mobile" />
        </image>
      </krpano>
      `;

      if (this.krpano) {
        this.krpano.call("loadxml(" + xml + ", null, MERGE, BLEND(0.5));");
      }
    },
    handleAddHotspotAry() {
      this.hotspotInfoAry.push({ value: "" });
    },
    handleCreateHotspot(value, i) {
      if (this.krpano) {
        const sphereAth = this.krpano.get("view.hlookat");
        const sphereAtv = this.krpano.get("view.vlookat");
        const hsName = "hs" + i;
        this.krpano.call("addhotspot(" + hsName + ")");
        this.krpano.set(
          "hotspot[" + hsName + "].url",
          "resources/panos/mark.png"
        );
        this.krpano.set("hotspot[" + hsName + "].ath", sphereAth);
        this.krpano.set("hotspot[" + hsName + "].atv", sphereAtv);
        this.krpano.set("hotspot[" + hsName + "].scale", 0.2);
        this.krpano.set("hotspot[" + hsName + "].zoom", true);
        this.krpano.set("hotspot[" + hsName + "].text", value);
        this.krpano.set(
          "hotspot[" + hsName + "].onloaded",
          "add_all_the_time_tooltip()"
        );
        this.krpano.set("hotspot[" + hsName + "].ondown", "draghotspot()");

        this.$set(this.hotspotInfoAry, i, {
          ...this.hotspotInfoAry[i],
          hsName
        });
      }
    },
    handleDelHotspot(value, index) {
      const { hsName } = this.hotspotInfoAry.find((item, i) => index === i);
      this.hotspotInfoAry = this.hotspotInfoAry.filter(
        (item, i) => index !== i
      );

      if (this.krpano) {
        if (hsName) {
          this.krpano.call("removehotspot(" + hsName + ")");
        }
      }
    },
    cancelHotspot() {
      if (this.krpano) {
        this.hotspotInfoAry.forEach(item => {
          this.krpano.call("removehotspot(" + item.hsName + ")");
        });
      }
      this.isShowHotspotInput = false;
      this.hotspotInfoAry = [{ value: "" }];
    },
    async saveHotspot() {
      if (this.krpano) {
        const tagList = this.hotspotInfoAry.map(item => {
          return {
            tagName: this.krpano.get("hotspot[" + item.hsName + "]")._type,
            attrStr: {
              url: "http://42.194.134.148:8285/data/origin/panorama/mark.png",
              name: this.krpano.get("hotspot[" + item.hsName + "]").name,
              text: this.krpano.get("hotspot[" + item.hsName + "]").text,
              ath: this.krpano.get("hotspot[" + item.hsName + "]").ath,
              atv: this.krpano.get("hotspot[" + item.hsName + "]").atv,
              scale: this.krpano.get("hotspot[" + item.hsName + "]").scale,
              zoom: this.krpano.get("hotspot[" + item.hsName + "]").zoom
              // onloaded: "add_all_the_time_tooltip()"
            }
          };
        });

        const payload = {
          tagList,
          panoId: this.paroramaInfo.id
        };

        // console.log(payload);
        try {
          const { code, param, msg } = await this.$post(
            "/imageData/add/tags",
            payload,
            {
              "Content-type": "application/json"
            }
          );
          if (code === 20000) {
            this.$message.success("操作成功");
          } else {
            this.$message.error(msg);
          }
        } catch (e) {
          console.log(e);
          this.$message.error("未知错误，请联系管理员！");
        }
      }
    },
    back() {
      this.$emit("panorama-desc-back");
    },
    handleKrpanoOnReadyCb(krpanoInterface) {
      this.krpano = krpanoInterface;
    }
  }
};
</script>

<style lang="scss">
.mask {
  position: fixed;
  top: -0.64rem;
  left: 0;
  width: 100%;
  height: 100vh;
  padding-top: 0.64rem;
  background-color: rgba(0, 0, 0, 0.7);
  z-index: 9999999;
  .panorama-desc-container {
    position: fixed;
    top: 0.64rem;
    left: 50%;
    margin-left: -40%;
    width: 80%;
    height: 87vh;
    z-index: 888;
    .panorama-desc-container-main {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: 30;
    }
    .pdci__input__wrap {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 300;
      transform: scale(0.7);
    }
    .panorama-desc-container-info {
      position: absolute;
      width: 2.88rem;
      height: 1.78rem;
      margin: 0.24rem;
      padding: 0.16rem;
      background: rgba(0, 0, 0, 0.3);
      color: #fff;
      z-index: 330;
      .pdci__name {
        margin-bottom: 0.16rem;
        font-weight: normal;
        font-size: 0.18rem;
      }
      .pdci__info {
        .pdci__title {
          font-size: 0.14rem;
          color: rgba(255, 255, 255, 0.6);
        }
        .pdci__desc {
          font-size: 0.14rem;
        }
      }
    }
    .pdci__more__desc {
      position: absolute;
      left: 0;
      bottom: 0.2rem;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 1rem;
      // background: rgba(0, 0, 0, 0.7);
      z-index: 330;
      .pdci__more_desc__warp {
        max-width: 4.8rem;
        display: flex;
        justify-content: space-around;
        align-items: center;
        .pdci__more__desc__item {
          margin-right: 0.1rem;
          border: 2px solid #fff;
          font-size: 0;
          > img {
            width: 0.8rem;
            height: 0.8rem;
            cursor: pointer;
          }
        }
        .pdci__more_desc__item__selected {
          @include borderColor("mainColor");
        }
      }
    }
    .pdci__add__hotspot {
      position: absolute;
      top: 1rem;
      right: 0.5rem;
      z-index: 330;
      .pdci__add__btn {
        background-color: rgba(0, 198, 255, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .pdci__add__hotspot__main {
        width: 3rem;
        max-height: 6rem;
        padding: 0.16rem;
        border: 1px solid rgba(0, 198, 255, 0.4);
        background-color: rgba(0, 198, 255, 0.4);
        overflow: auto;
        .pdci__add__hotspot__title {
          display: flex;
          margin-bottom: 0.2rem;
          color: #fff;
          .pdci__hotspot__title_left {
            .pdci__title {
              font-size: 0.16rem;
              font-weight: normal;
            }
            .pdci__desc {
              font-size: 0.14rem;
            }
          }
          .pdci__hotspot__title__right {
            margin-left: 0.16rem;
            font-size: 0.2rem;
            cursor: pointer;
          }
        }
        .pdci__add__hotspot__content {
          display: flex;
          margin-bottom: 0.2rem;
          .el-input {
            margin-right: 0.2rem;
          }
        }
        .pdci__add__hotspot__btns {
          text-align: right;
        }
      }
    }

    .back {
      position: absolute;
      left: 50%;
      bottom: 0.5rem;
      width: 1rem;
      height: 0.35rem;
      transform: translateX(-50%);
      line-height: 0.35rem;
      color: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(0, 198, 255, 0.4);
      border-radius: 2px;
      background: #1fb0d8;
      text-align: center;
      cursor: pointer;
      font-size: 0.2rem;
      z-index: 330;
    }
  }
}
</style>