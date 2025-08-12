<template>
  <div class="modal-input">
    <div class="modal-input-header">
      <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>{{ headerTitle }}</span>
      </div>
      <div class="modal-input-box">
        <el-input
          placeholder="请输入内容"
          v-model="name"
          @input="inputName"
        ></el-input>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorText"
          >请输入区域名称</span
        >
      </div>
      <div v-if="isUnitModal">
        <div class="modal-input-title">
          <span class="modal-input-must-icon">*</span>
          <span>经度</span>
        </div>
        <div class="modal-input-box">
          <el-input
            v-model="lng"
            placeholder="请输入内容"
            @input="inputLng"
          ></el-input>
          <span style="color: rgba(239, 33, 0, 1)" v-if="isShowLngErrorText"
            >请输入经度</span
          >
        </div>
      </div>
      <div v-if="isUnitModal">
        <div class="modal-input-title">
          <span class="modal-input-must-icon">*</span>
          <span>纬度</span>
        </div>
        <div class="modal-input-box">
          <el-input
            v-model="lat"
            placeholder="请输入内容"
            @input="inputLat"
          ></el-input>
          <span style="color: rgba(239, 33, 0, 1)" v-if="isShowLatErrorText"
            >请输入纬度</span
          >
        </div>
      </div>
    </div>
    <div class="modal-input-content">
      <div class="modal-input-title">
        <span>{{ contentTitle }}</span>
      </div>
      <div class="modal-textarea-box">
        <el-input
          type="textarea"
          resize="none"
          :rows="8"
          placeholder="请输入内容"
          v-model="desc"
          @input="inputDesc"
        ></el-input>
      </div>
    </div>

    <div class="dialog-btn">
      <el-button size="mini" @click="resetDialog">重置</el-button>
      <el-button
        size="mini"
        @click="saveDialog"
        >保存</el-button
      >
    </div>
  </div>
</template>

<script>
const config = {
  "Content-Type": "	application/json",
};

export default {
  props: {
    headerTitle: {
      type: String,
      default: "区域名称",
    },
    contentTitle: {
      type: String,
      default: "区域描述",
    },
    isUnitModal: Boolean,
    id: Number,
    url: String,
    modalName: String,
    modalDesc: String,
    modalLat: String,
    modalLng: String,
    isShowModalInput: Boolean,
    successMessage: String,
    failMessage: String,
  },
  data() {
    return {
      name: "",
      desc: "",
      lat: "",
      lng: "",
      isShowErrorText: false,
      isShowLatErrorText: false,
      isShowLngErrorText: false,
    };
  },
  watch: {
    isShowModalInput: {
      handler(newFlag) {
        if (!newFlag) {
          this.resetDialog();
        } else {
          this.name = this.modalName;
          this.desc = this.modalDesc;
          this.lat = this.modalLat;
          this.lng = this.modalLng;
        }
      },
      immediate: true,
    },
  },
  methods: {
    inputName(value) {
      this.name = value;
      if (this.name) {
        this.isShowErrorText = false;
      }
    },
    inputDesc(value) {
      this.desc = value;
    },
    inputLng(value) {
      this.lng = value;
      if (this.lng) {
        this.isShowLngErrorText = false;
      }
    },
    inputLat(value) {
      this.lat = value;
      if (this.lat) {
        this.isShowLatErrorText = false;
      }
    },
    resetDialog() {
      this.name = "";
      this.desc = "";
      this.lng = "";
      this.lat = "";
    },
    saveDialog() {
      if (!this.name) {
        this.isShowErrorText = true;
        return;
      }

      if (!this.lat && this.isUnitModal) {
        this.isShowLatErrorText = true;
        return;
      }

      if (!this.lng && this.isUnitModal) {
        this.isShowLngErrorText = true;
        return;
      }

      const data = {
        id: this.id,
        name: this.name,
        description: this.desc,
        latitude: this.lat || undefined,
        longitude: this.lng || undefined,
      };
      this.$post(this.url, data, config)
        .then((res) => {
          if (res.code === 20000) {
            this.resetDialog();
            this.$message.success(this.successMessage);
            this.$emit("hide-modal-input", false);
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          this.$message.error(this.failMessage);
        });
    },
  },
};
</script>

<style lang="scss">
.modal-input {
  .modal-input-header {
    .modal-input-title {
      margin-bottom: 0.08rem;
      .modal-input-must-icon {
        color: rgba(239, 33, 0, 1);
      }
      span {
        color: rgba(255, 255, 255, 1);
      }
    }
    .modal-input-box {
      .el-input {
        background-color: #051d28;
        .el-input__inner {
          color: rgba(255, 255, 255, 1);
          @include borderSolid(1px, "op2MainColor");
          background-color: #051d28 !important;
        }
      }
    }
  }
  .modal-input-content {
    margin-top: 0.24rem;
    .modal-input-title {
      margin-bottom: 0.08rem;
      span {
        color: rgba(255, 255, 255, 1);
      }
    }
    .modal-textarea-box {
      .el-textarea {
        background-color: #051d28;
        .el-textarea__inner {
          color: rgba(255, 255, 255, 1);
          @include borderSolid(1px, "op2MainColor");
          background-color: #051d28 !important;
        }
      }
    }
  }

  .dialog-btn {
    margin-top: 0.24rem;
    text-align: right;
    .el-button {
      padding-left: 0.3rem;
      padding-right: 0.3rem;
      @include backgroundColor("mainColor"); 
      color: #000 !important;
    }
  }
}
</style>