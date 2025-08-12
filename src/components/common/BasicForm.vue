<template>
  <div class="form-wrap">
    <el-form
      ref="form"
      :rules="formBasicInfo.rules"
      :label-position="formBasicInfo.labelPosition"
      :model="formData"
      :class="[formBasicInfo.formClass,formBasicInfo.formStyle]"
      :style="{ width: formBasicInfo.width || '26%' }"
    >
      <!-- 用formItem避免eslint报错上层已有item -->
      <el-form-item
        v-for="(formItem, index) in formBasicInfo.formItem"
        :key="index"
        :style="formItem.style || formBasicInfo.style"
        :class="[formItem.class,formItem.style]"
        :prop="formItem.key"
        :label="!formItem.slotName ? formItem.label : ''"
        :label-width="
          (formItem.label && formItem.label.length) || formItem.labelWith
            ? `${formBasicInfo.labelWith || formItem.labelWith}`
            : '0'
        "
      >
        <div v-if="!formItem.slotName">
          <div v-if="formItem.type === 'input'" :style="{ display: 'flex' }">
            <div>
                <el-input
                  :type="formItem.inputType"
                  v-model="formData[`${formItem.key}`]"
                  :style="{
                    width: formItem.width || formBasicInfo.formCompontWidth || '100%',
                  }"
                  :placeholder="formItem.placeholder || `请输入${formItem.label || ''}`"
                />
              <span class="tips">{{formItem.tips}}</span>
            </div>
            
            <el-button 
              v-if="formItem.extendBtn" 
              size="mini"
              class="formItem-extendBtn"
              @click="handleClick(formItem.extendBtn)"
            >{{formItem.extendBtn}}</el-button>
          </div>
          

          <el-upload
            v-if="formItem.type === 'upload'"
            v-model="formData[`${formItem.key}`]"
            :action="uploadAction"
            :headers="headers"
            list-type="picture-card"
            :before-upload="imgPreview"
            :on-error="handleAvatarError"
            :on-success="
              (res, file, fileList) =>
                uploadSuccess(res, file, fileList, formItem)
            "
            :multiple="formItem.multiple || false"
            :show-file-list="false"
          >
            <img
              v-if="
                formData[`${formItem.key}`] && formData[`${formItem.key}`] !== ''
              "
              :src="formData[`${formItem.key}`]"
              class="avatar"
              :style="{
                width: formItem.width || formBasicInfo.formCompontWidth,
                height: formItem.height,
              }"
            />
            <i v-else slot="default" class="el-icon-plus" />
          </el-upload>
          <el-input
            v-if="formItem.type === 'textarea'"
            v-model="formData[`${formItem.key}`]"
            type="textarea"
            :style="{
              width: formItem.width || formBasicInfo.formCompontWidth || '100%',
            }"
            :placeholder="formItem.placeholder || `请输入${formItem.label || ''}`"
            :autosize="formItem.autosize || false"
            :maxlength="formItem.maxlength"
            :show-word-limit="formItem.showWordLimit"
          />
          <el-date-picker
            v-if="formItem.type === 'dateRange'"
            v-model="formData[`${formItem.key}`]"
            type="daterange"
            :value-format="formItem.valueFormat"
            :clearable="formItem.clearable || false"
            range-separator="-"
            :start-placeholder="formItem.startPlaceholder"
            :end-placeholder="formItem.endPlaceholder"
            class="filter-item search-item"
          />
          <el-date-picker
            v-if="formItem.type === 'date'"
            v-model="formData[`${formItem.key}`]"
            type="date"
            :disabled="formItem.disabled || false"
            :value-format="formItem.valueFormat"
            :placeholder="formItem.placeholder || `请选择${formItem.label || ''}`"
            :format="formItem.format"
            :style="{
              width: formItem.width || formBasicInfo.formCompontWidth || '100%',
            }"
          />
          <el-select
            v-if="formItem.type === 'select'"
            ref="select"
            v-model="formData[`${formItem.key}`]"
            filterable
            :multiple="formItem.multiple"
            :popper-class="formBasicInfo.selectPopperClass"
            :clearable="formItem.clearable || false"
            :placeholder="formItem.placeholder || `请选择${formItem.label || ''}`"
            :disabled="formItem.disabled || false"
            :style="{
              width: formItem.width || formBasicInfo.formCompontWidth || '100%',
            }"
            class="filter-item search-item"
            @change="formSelect(formData, formItem.key)"
          >
            <el-option
              v-for="(opt, i) in formItem.options"
              :key="i"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </div>
        <!-- 自定义的内容放在表单里方便数据统一管理 -->
        <div v-if="formItem.slotName">
          <slot
            :name="formItem.slotName"
            :row="formItem"
            :value="formData[`${formItem.key}`]"
            :$index="index"
          />
        </div>
      </el-form-item>
    </el-form>
    <slot name="footer"></slot>
  </div>
</template>

<script>
// import { getToken } from '@/utils/auth'
export default {
  props: {
    formData: {
      type: Object,
      default: () => {},
    },
    // paginationTotal: {
    //   type: Number,
    //   default: 0
    // },
    formBasicInfo: {
      type: Object,
      default: () => {},
    },
    showBtn: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      uploadAction: `${process.env.VUE_APP_BASE_API}system/img/uploadImg`,
      headers: {
        // Authorization: `bearer ${getToken()}`
      },
      pagination: {
        size: 10,
        num: 1,
      },
      item: {},
    };
  },
  methods: {
    clearValidate(){
      this.$refs['form'].clearValidate()
    },
    handleClick(extendName) {
      this.$emit('handel-extend-btn', extendName);
    },
    formSelect(formData, key = "") {
      this.$emit("formSelect", { queryObj: formData, key: key });
    },
    save() {
      this.$refs.form.validate((valid) => {
        if (valid) {
          this.$emit("save", this.formData);
        } else {
          return false;
        }
      });
    },
    reset() {
      this.$emit("cancle");
    },
    imgPreview(file, fileList) {
      const fileName = file.name;
      const regex = /(.jpg|.jpeg|.gif|.png|.bmp)$/;
      if (!regex.test(fileName.toLowerCase())) {
        this.$message.error("请选择图片文件");
      }
    },
    handleAvatarError(res, file) {
      this.$message.error("上传失败");
    },
    uploadSuccess(res, file, fileList, formItem) {
      this.$emit("uploadSuccess", { key: formItem.key, data: res && res.data }); // 上传得到的url传回父组件修改，目前大多数表单数据能直接映射
    },
  },
};
</script>

<style lang="scss">
.form-wrap {
  width: 100%;
  height: 100%;
  overflow: auto;
  position: absolute;
  box-sizing: border-box;
  padding: 0.2rem 0.24rem;
  padding-bottom: 1.4rem;
  .tips{
    color: rgba(255, 255, 255, 0.5);
  }
  .formItem-extendBtn{
    @include backgroundColor("mainColor");
    color: #051d28;
    @include borderColor("op6MainColor");
    margin-left: 0.1rem;
  }
}

.extendBtn {
  @include backgroundColor("mainColor");
  color: #051d28;
  @include borderColor("op6MainColor");
}

.btn {
  .el-button {
    width: 0.88rem;
    height: 0.32rem;
    line-height: 0.2rem;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    border-radius: 4px;
    background: none;
    padding: 0.07rem;
    @include fontColor("mainColor");
    margin-left: 0.16rem;
    &:hover {
      background: none;
      @include fontColor("mainColor");
    }
  }
  .el-button.is-plain:focus,
  .el-button.is-plain:hover {
    background: none;
    @include fontColor("mainColor");
  }
  .save {
    @include backgroundColor("mainColor");
    color: #051d28 !important;
    &:hover {
      @include backgroundColor("mainColor");
      color: #051d28 !important;
    }
  }
}
.stationFormStyle{
  display: flex;
  flex-wrap: wrap;
}
.stationStyle{
  width: 34%;
}
.stationBottomStyle{
  width: 100%
}
</style>