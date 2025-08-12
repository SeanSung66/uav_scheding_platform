<template>
    <div class="upload-dialog">
        <el-dialog
            :title="isUpload ? '修改数据' : '上传数据'"
            :visible="isShowUploadDialog"
            @close="handleUploadDialogCancel"
        >
            <div class="upload" v-if="!isUpload">
                <span><span style="color: #f56c6c">*</span>数据文件</span>
                <el-upload
                    class="upload_btn"
                    ref="upload"
                    action="/"
                    :file-list="fileList"
                    :auto-upload="true"
                    :accept="acceptType"
                    :limit="1"
                    :multiple="false"
                    :on-remove="handleUploadRemove"
                    :http-request="addFileToFormData"
                >
                    <el-button slot="trigger" type="primary">选择</el-button>
                    <!-- <div slot="tip" class="el-upload__tip">
                        只能上传zip文件，文件名不能包含’#‘特殊字符
                    </div> -->
                    <div style="color: #f56c6c" v-if="showErrorUploadFileMsg">
                        {{ showErrorUploadFileMsg }}
                    </div>
                </el-upload>
            </div>
            <!-- <el-form
                ref="uploadForm"
                label-position="top"
                :model="form"
                :rules="rules"
            >
                <el-form-item
                    label="名称"
                    prop="name"
                    :label-width="formLabelWidth"
                >
                    <el-input v-model="form.name" autocomplete="off"></el-input>
                </el-form-item>

                <div style="display: flex; justify-content: space-between">
                    <el-form-item label="时间" :label-width="formLabelWidth">
                        <el-date-picker
                            v-model="form.dataValue"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期时间"
                        >
                        </el-date-picker>
                    </el-form-item>
                </div>
            </el-form> -->
                
                    <!-- <el-form-item
                        label="地区"
                        prop="area"
                        :label-width="formLabelWidth"
                    >
                        <el-cascader
                            v-model="form.area"
                            placeholder="请选择行政区域"
                            clearable
                            :options="regionOptions"
                            :props="{
                                expandTrigger: 'hover',
                                value: 'code',
                                label: 'name',
                            }"
                        ></el-cascader>
                    </el-form-item> -->
                    <!-- <el-form-item
                        label="单位"
                        prop="unit"
                        :label-width="formLabelWidth"
                    >
                        <el-select
                            v-model="form.unit"
                            placeholder="请选择单位"
                            :loading="unitLoading"
                            @focus="handleUnitFocus"
                        >
                            <el-option
                                v-for="item in unitOptions"
                                :key="item.uuid"
                                :label="item.name"
                                :value="item.id"
                            ></el-option>
                        </el-select>
                    </el-form-item> -->
                
                <!-- <div style="display: flex; justify-content: space-between">
          <el-form-item label="经度" :label-width="formLabelWidth">
            <el-input v-model="form.lng" autocomplete="off"></el-input>
          </el-form-item>
          <el-form-item label="纬度" :label-width="formLabelWidth">
            <el-input v-model="form.lat" autocomplete="off"></el-input>
          </el-form-item>
        </div> -->
            <div slot="footer" class="dialog-footer">
                <el-button @click="handleUploadDialogCancel">取 消</el-button>
                <el-button
                    type="primary"
                    :loading="isUploading"
                    :disabled="isUploading"
                    @click="handleUploadDialogConfirm"
                    >{{ isUploading ? "上传中" : "确 定" }}</el-button
                >
            </div>
        </el-dialog>
    </div>
</template>

<script>
import levelJson from "../../level.json";

export default {
    props: {
        isUpload: Boolean,
        isUploading: Boolean,
        isShowUploadDialog: Boolean,
        typeActive: Number,
        updateImageDate: Object,
        currentMissionRecord: Object,
        acceptType: {
          default: '.zip, .srt',
          type: String
        }
    },
    data() {
        return {
            form: {
                dataValue: "",
                name: "",
                lat: "",
                lng: "",
                area: "",
                unit: ""
            },
            rules: {
                name: [
                    {
                        required: true,
                        validator: this.nameValidator,
                        trigger: "blur"
                    }
                ],
                area: [
                    { required: true, message: "请选择地区", trigger: "change" }
                ],
                unit: [
                    { required: true, message: "请选择单位", trigger: "change" }
                ]
            },
            formLabelWidth: "120px",
            unitLoading: false,
            unitOptions: [],
            regionOptions: levelJson,
            fileList: [],
            showErrorUploadFileMsg: "",
        };
    },
    async created() {
        this.uploadFormData = new FormData();
        // await this.handleUnitFocus();
    },
    watch: {
        isUpload: {
            handler(nextValue) {
                if (nextValue) {
                    const {
                        name,
                        region,
                        unitId,
                        lat,
                        log,
                        recordTime
                    } = this.updateImageDate;
                    this.form = {
                        name,
                        lat,
                        lng: log,
                        unit: unitId,
                        area: region.split(","),
                        dataValue: recordTime
                    };
                }
            },
            immediate: true
        },
        isShowUploadDialog(nextValue) {
            if (!nextValue) {
                Object.keys(this.form).forEach(item => {
                    this.form[item] = "";
                    this.uploadFormData.delete(item);
                });
            }
        }
    },
    methods: {
        nameValidator(rule, value, callback) {
            if (!value) {
                callback(new Error("请输入内容"));
            } else if (value.includes("#")) {
                callback(new Error("请勿输入’#‘特殊字符"));
            } else {
                callback();
            }
        },
        handleUploadDialogCancel() {
            if (this.isUploading) {
                return;
            }
            this.fileList = [];
            this.uploadFormData.delete("file");
            this.$emit("handle-upload-dialog-cancel");
        },
        handleUploadDialogConfirm() {
            if (!this.fileList.length && !this.isUpload) {
                this.showErrorUploadFileMsg = "请选择上传文件";
                return;
            }

            if (this.fileList.length) {
                const [{ name }] = this.fileList;
                if (name.includes("#")) {
                    this.showErrorUploadFileMsg = "上传文件请勿包含’#‘特殊字符";
                    return;
                }
            }
            this.$emit(
                "handle-upload-dialog-confirm",
                this.uploadFormData,
                this.isUpload
            );
            // this.$refs.uploadForm.validate(valid => {
            //     if (valid) {
            //         const { name, lat, lng, unit, area, dataValue } = this.form;
            //         const payload = {
            //             name,
            //             lat,
            //             log: lng,
            //             unitId: unit,
            //             recordTime: dataValue,
            //             region: area,
            //             id: this.updateImageDate.id || undefined
            //         };
            //         Object.keys(payload).forEach(item => {
            //             if (payload[item]) {
            //                 this.uploadFormData.set(item, payload[item]);
            //             }
            //         });

            //         this.$emit(
            //             "handle-upload-dialog-confirm",
            //             this.uploadFormData,
            //             this.isUpload
            //         );
            //     } else {
            //         console.log("error submit!!");
            //         return false;
            //     }
            // });
        },
        addFileToFormData(file,fileList) {
            this.showErrorUploadFileMsg = "";
            this.fileList = [{ name: file.file.name, file: file.file }];
            this.uploadFormData.append("file", file.file);
        },
        handleUploadRemove(file, fileList) {
            this.uploadFormData.delete("file");
            this.fileList = [];
        },
        // async handleUnitFocus() {
        //     if (this.unitOptions.length) return;
        //     this.unitLoading = true;
        //     try {
        //         const res = await this.$post(
        //             "/sysUnit/listSysUnitBy",
        //             {
        //                 pageSize: 999,
        //                 pageNo: 1
        //             },
        //             { "Content-type": "application/json" }
        //         );
        //         if (res.code === 20000) {
        //             this.unitLoading = false;
        //             this.unitOptions = res.param.sysUnitEntityIPage.records;
        //         } else {
        //             this.$message.error(res.msg);
        //         }
        //     } catch (e) {
        //         console.log(e);
        //         this.unitLoading = false;
        //         this.$message.error("获取单位列表错误");
        //     }
        // }
    }
};
</script>

<style lang='scss'>
.upload-dialog {
    .el-dialog {
        width: 6.4rem;
        .el-dialog__body {
            padding-top: 0.24rem;
            color: #fff;
            .upload {
                margin-bottom: 0.05rem;
                .upload-wrap {
                  display: flex;
                }
                .el-upload-list {
                  margin-left: 0.16rem;
                  width: calc(100% - 0.82rem);
                  max-height: 3rem;
                  overflow-y: inherit;
                  .el-upload-list__item:hover {
                    @include backgroundColor("op4MainColor");
                    .el-upload-list__item-name {
                      white-space: normal;
                      color: #fff;
                    }
                    .el-icon-document {
                      color: #fff;
                    }
                    .el-icon-close {
                      color: #fff;
                    }
                  }
                }
                .el-upload__tip {
                    color: #fff;
                }
                .el-button {
                    margin-top: 0.05rem;
                    padding-top: 0.07rem;
                    padding-bottom: 0.07rem;
                    @include borderSolid(1px, "op2MainColor");
                    background-color: transparent;
                    @include fontColor("mainColor");
                }
            }
            .el-form-item {
                flex: 1;
                margin-right: 0.1rem;
                .el-form-item__label {
                    line-height: 0.2rem;
                    color: #fff;
                }
                .el-input__inner {
                    @include borderSolid(1px, "op2MainColor");
                    color: #fff;
                    background-color: transparent;
                }
                .el-range-input {
                    background-color: transparent;
                    color: #fff;
                }
            }
        }
    }
}
</style>
