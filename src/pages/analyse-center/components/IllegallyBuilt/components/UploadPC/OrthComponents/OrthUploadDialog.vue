<template>
    <div class="upload-dialog">
        <el-dialog
            :title="isUpload ? '修改数据' : '上传数据'"
            :visible="isShowUploadDialog"
            @close="handleUploadDialogCancel"
        >
            <div class="upload" v-if="!isUpload">
                <span><span style="color: #f56c6c">*</span>上传正射文件</span>
                <el-upload
                    class="upload-demo"
                    ref="upload"
                    action="/"
                    accept=".zip"
                    :file-list="fileList"
                    :limit="1"
                    :multiple="false"
                    :auto-upload="true"
                    :on-remove="handleUploadRemove"
                    :http-request="addFileToFormData"
                >
                    <el-button slot="trigger" type="primary">选择</el-button>
                    <div slot="tip" class="el-upload__tip">
                        只能上传zip文件，文件名不能包含’#‘特殊字符
                    </div>
                    <div style="color: #f56c6c" v-if="showErrorUploadFileMsg">
                        {{ showErrorUploadFileMsg }}
                    </div>
                </el-upload>
            </div>
            <el-form
                ref="uploadForm"
                label-position="top"
                :model="form"
                :rules="rules"
                :inline="true"
                label-width="100px"
            >
                <div style="display: flex; justify-content: space-between">
                    <el-form-item
                        label="名称"
                        prop="name"
                    >
                        <el-autocomplete
                            class="inline-input"
                            v-model="form.name" 
                            :fetch-suggestions="querySearch"
                            placeholder="请输入内容"
                            :trigger-on-focus="false"
                        ></el-autocomplete>
                    </el-form-item>
                    <el-form-item prop="dataValue" label="时间">
                        <el-date-picker
                            v-model="form.dataValue"
                            type="datetime"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期时间"
                        >
                        </el-date-picker>
                    </el-form-item>
                </div>
                <div style="display: flex; justify-content: space-between">
                    <el-form-item label="单位" prop="unitId">
                        <el-select v-model="form.unitId" placeholder="请选择所属单位">
                            <el-option 
                                v-for="item in unitIdOptions"
                                :key="item.name + item.id"
                                :label="item.name" 
                                :value="item.id"
                            >
                            </el-option>
                        </el-select>
                    </el-form-item>
                    <el-form-item label="标签" prop="tagId">
                        <el-select v-model="form.tagId" placeholder="请选择标签">
                            <el-option 
                                v-for="item in tagIdOptions"
                                :key="item.name + item.id"
                                :label="item.name" 
                                :value="item.id"
                            >
                            </el-option>
                        </el-select>
                    </el-form-item>
                </div>
                <div style="display: flex; justify-content: space-between">
                    <el-form-item label="经度" prop="lng">
                        <el-input
                            id = "lng"
                            v-model="form.lng" 
                            autocomplete="off"
                            @change="Chargelng"
                        >
                        </el-input>
                    </el-form-item>
                    <el-form-item label="纬度" prop="lat">
                        <el-input 
                            id = "lat"
                            v-model="form.lat" 
                            autocomplete="off"
                            @change="Chargelat" 
                        >
                        </el-input>
                    </el-form-item>
                </div>
            </el-form>
            <div slot="footer" class="dialog-footer">
                <el-button @click="handleUploadDialogCancel">取 消</el-button>
                <el-button
                    type="primary"
                    :loading="overall_isuploading"
                    :disabled="overall_isuploading"
                    @click="handleUploadDialogConfirm"
                    >{{ overall_isuploading ? "上传中" : "确 定" }}</el-button
                >
            </div>
        </el-dialog>
    </div>
</template>

<script>
import { mapState, mapGetters } from "vuex";

export default {
    props: {
        isUpload: Boolean,
        isUploading: Boolean,
        isShowUploadDialog: Boolean,
        updateImageDate: Object,
        imageName:String,
        myrecordTime:String,
        myuintId: Number,
        mytagId: Number,
        mylng: Number,
        mylat: Number,
        pageNo: Number,
        pageSize: Number,
    },
    computed: {
        ...mapState([
            "overall_isuploading",
        ]),
    },
    mounted(){
        this.loadAllfilenames();
    },
    watch: {
        
    },
    data() {
        return {
            form: {
                dataValue: "",
                name: "",
                lat: "",
                lng: "",
                unitId: "",
                tagId:""
            },
            rules: {
                name: [
                    {
                        required: true,
                        validator: this.nameValidator,
                        trigger: "blur"
                    }
                ],
                dataValue: [
                    {
                        required: true,
                        validator: this.timeValidator,
                        trigger: "change"
                    }
                ],
                unitId: [
                    {
                        required: true,
                        validator: this.unitIdIdValidator,
                        trigger: "change"
                    }
                ],
                tagId: [
                    {
                        required: true,
                        validator: this.tagIdValidator,
                        trigger: "change"
                    }
                ]
            },

            unitIdOptions: [],
            tagIdOptions:[],
            fileList: [],
            showErrorUploadFileMsg: "",
            fileListLas: [],
            showErrorUploadFileMsgLas: "",
            filenames: [],
            state2: '',
        };
    },
    async created() {
        this.uploadFormData = new FormData();
        await this.getunitId();
        await this.getTagid();
    },
    watch: {
        isUpload: {
            handler(nextValue) {
                if (nextValue) {

                    // debugger

                    this.form.name = this.imageName;
                    this.form.dataValue=this.myrecordTime;
                    this.form.unitId = this.myuintId;
                    this.form.tagId = this.mytagId;
                    this.form.lng = this.mylng;
                    this.form.lat = this.mylat;

                    console.log("this.form",this.form);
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
        },
    },
    methods: {
        nameValidator(rule, value, callback) {
            if (!value) {
                callback(new Error("请输入名字"));
            } else if (value.includes("#")) {
                callback(new Error("请勿输入’#‘特殊字符"));
            } else {
                callback();
            }
        },
        timeValidator(rule, value, callback) {
            if (!value) {
                callback(new Error("请输入时间"));
            } else {
                callback();
            }
        },
        uintIdValidator(rule, value, callback) {
            if (!value) {
                callback(new Error("请输入单位"));
            } else {
                callback();
            }
        },
        tagIdValidator(rule, value, callback) {
            if (!value) {
                callback(new Error("请输入单位"));
            } else {
                callback();
            }
        },
        handleUploadDialogCancel() {
            this.fileList = [];
            if (this.isUploading) {
                this.$emit("handle-upload-dialog-cancel");
                return;
            }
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

            this.fileList = [];

            this.$refs.uploadForm.validate(valid => {
                if (valid) {
                    const { name, lat, lng, unitId, dataValue, tagId } = this.form;
                    const payload = {
                        name,
                        lat,
                        unitId,
                        tagId,
                        lng,
                        recordTime: dataValue,
                        id: this.updateImageDate.id || undefined
                    };

                    Object.keys(payload).forEach(item => {
                        if (payload[item]) {
                            this.uploadFormData.set(item, payload[item]);
                        }
                    });

                    this.$emit(
                        "handle-upload-dialog-confirm",
                        this.uploadFormData,
                        this.isUpload
                    );
                } else {
                    console.log("error submit!!");
                    return false;
                }
            });
        },
        addFileToFormData(file) {
            this.showErrorUploadFileMsg = "";
            this.fileList = [{ name: file.file.name, file: file.file }];
            this.uploadFormData.append("file", file.file);
        },
        handleUploadRemove(file, fileList) {
            this.fileList = [];
            this.uploadFormData.delete("file");
        },
        async getunitId() {
            try {
                const data = await this.$post(
                    "/sysUnit/listSysUnitBy",
                    {
                        pageNo: this.pageNo,
                        pageSize: this.pageSize,

                    }
                );

                const { code, msg, param } = data;
                if (code === 20000) {
                    const unitIdEntityList = param.sysUnitEntityIPage.records;
                    this.unitIdOptions = [];
                    unitIdEntityList.forEach(item => {
                        this.unitIdOptions.push({
                            id: item.id,
                            name: item.name,
                        });
                    });
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                this.$message.error("获取单位失败，请重试！");
            }
        },
        async getTagid() {
            try {
                const data = await this.$get("/sysTag/get/all/tag/list");

                const { code, msg, param } = data;
                if (code === 20000) {
                    const tagIdEntityList = param.list;
                    this.tagIdOptions = [];
                    tagIdEntityList.forEach(item => {
                        this.tagIdOptions.push({
                            id: item.id,
                            name: item.name,
                        });
                    });
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                this.$message.error("获取标签失败，请重试！");
            }
        },
        querySearch(queryString, cb) {
            var filenames = this.filenames;
            var results = queryString ? filenames.filter(this.createFilter(queryString)) : filenames;
            // 调用 callback 返回建议列表的数据
            cb(results);
        },
        createFilter(queryString) {
            return (filename) => {
                return (filename.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0);
            };
        },
        async loadAllfilenames(){
            try {

                // debugger

                var my_filenames = [];
                
                var data = await this.$get("/part/upload/file/get/name/list",
                    {
                        source: 2
                    }
                );
                const {code,msg,param} = data;

                for(var i=0;i < param.list.length;i++){
                    var my_filename = {};
                    my_filename.value = param.list[i];
                    my_filenames.push(my_filename);
                }
                this.filenames = my_filenames;

                console.log("New filenames", this.filenames);
            }catch (e) {
                this.$message.error("获取名称失败，请重试！");
            }
        },
        Chargelng(val){
            if( ! /^(\-|\+)?\d+(\.\d+)?$/.test(val)){
                alert('请输入正确经度');
                this.form.lng='';
                document.getElementById("lng").value="";
            }else{
                if(Number(val) < -180 || Number(val) > 180){
                    alert('请输入正确经度');
                    this.form.lng='';
                    document.getElementById("lng").value="";
                }
            }
        },
        Chargelat(val){
            if( ! /^(\-|\+)?\d+(\.\d+)?$/.test(val)){
                alert('请输入正确纬度');
                this.form.lat='';
                document.getElementById("lat").value="";
            }else{
                if(Number(val) < -90 || Number(val) > 90){
                    alert('请输入正确纬度');
                    this.form.lng='';
                    document.getElementById("lat").value="";
                }
            }
        }
    }
};
</script>

<style lang='scss'>
.upload-dialog {
    .el-dialog {
        width: 6.4rem;
        .el-dialog__body {
            padding: .24rem .3rem .05rem .2rem;
            color: #fff;
            .upload {
                position: relative;
                top:10px;
                left:25px;
                margin-bottom: 0.25rem;
                .el-upload__tip {
                    color: #fff;
                }
                .el-upload-list__item:first-child{
                    width: 450px;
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
            .el-form{
                position: relative;
                left:25px;
                .el-form-item {
                    flex: 1;
                    margin-right: 0.1rem;
                    .el-form-item__label {
                        line-height: 0.2rem;
                        color: #fff;
                    }
                    .el-input__inner {
                        width: 200px;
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
}
</style>
