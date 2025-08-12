<template>
    <div class="point-cloud">
        <div class="accont-list">
            <CommonSearch
                :gridOrlist="gridOrlist"
                :orderField="orderField"

                @handle-search="search" 
                @handle-reset="reset" 
                @handle-sort="handleSort"

                @change-layout="changelayout"
            />
            <OrthOperate
                :gridOrlist="gridOrlist"

                @handle-upload="handleUpload" 
                @delete-select-point-cloud="deleteSeletedPonitCloud"
                @bulk-operation="bulkOperation"
                @select-all="selectAll"
                @download="download"
                @del="del">
            </OrthOperate>
            <div class="content">
                <OrthDataContent
                    :isSelectAll="isSelectAll"
                    :isBulkOperation="isBulkOperation"
                    :pcDataList="tableData"
                    :gridOrlist="gridOrlist"
                    
                    @handle-copy="handleCopy"
                    @handle-desc="handleDesc"
                    @handle-edit="handleEdit"
                    @handle-del="handleDel"
                    @handle-download="handleDownload"
                    @handle-select-item="handleSelectItem"
                />
            </div>
            <el-pagination
                layout="prev, pager, next"
                :total="total"
                :current-page="pageNo"
                :page-size="pageSize"
                @current-change="commonPageChange"
            ></el-pagination>
        </div>
        <OrthUploadDialog
            ref="PCupload"
            :pageNo="pageNo"
            :pageSize="pageSize"
            :isUpload="isUpload"
            :isUploading="isUploading"
            :imageName="imageName"
            :myrecordTime="myrecordTime"
            :myuintId="myuintId"
            :mytagId="mytagId"
            :mylng="mylng"
            :mylat="mylat"
            :isShowUploadDialog="isShowUploadDialog"
            :updateImageDate="updateImageDate"
            @handle-upload-dialog-cancel="handleUploadDialogCancel"
            @handle-upload-dialog-confirm="handleUploadDialogConfirm"
        />
        <!-- <cesiumDialog 
            @handle-close="handleClose" 
            :jsonUrl="pcJsonUrl"
            v-if="cesiumDialogVisible"
        >
        </cesiumDialog> -->
        <el-dialog 
            title="点云预览" 
            :visible.sync="dialogVisible" 
            center :append-to-body='false' 
            :lock-scroll="false"
            :before-close="handleClose">
            <OrthImage
                :jsonUrl="pcJsonUrl"
                :layerRange="layerRange"
                v-if="CommonDialogCesiumVisible"
                >
            </OrthImage>
            <div class="button-i">
                <el-button v-show="isUploading" @click="getThumbnail()" type="primary" >下一步</el-button>
            </div>
        </el-dialog>
    </div>
</template>
<script>
import OrthUploadDialog from "./OrthComponents/OrthUploadDialog";
import OrthImage from './OrthComponents/OrthoImage'
import OrthDataContent from "./OrthComponents/OrthDataContent"
import OrthOperate from "./OrthComponents/OrthOperate"

import levelJson from "./assets/level.json";
import { findLevelJsonName } from "./assets/unit";
import { mapState, mapMutations,mapGetters } from "vuex";
import CommonSearch from "./common/CommonSearch"
import CommonDialogCesium from "./common/CommonDialogCesium"
import html2canvas from 'html2canvas';


const config = {
    "Content-type": "application/json"
};

export default {
    name: "account-manage",
    components: {
        CommonSearch,
        OrthUploadDialog,
        OrthDataContent,
        OrthOperate,
        CommonDialogCesium,
        OrthImage
    },
    data() {
        return {

            layerRange: null,
            
            gridOrlist: true,
            orderField: 0,

            editId: 0,
            editfileName: "",
            isLoading: false,
            imageName:'',
            myrecordTime:'',
            myuintId: 0,
            mytagId: 0,
            mylng:0,
            mylat:0,
            tableData: [],
            total: 0,
            pageSize: 10,
            pageNo: 1,
            form: null,
            formLabelWidth: "120px",
            regionOptions: levelJson,
            unitLoading: false,
            unitOptions: [],
            isUpload: false,
            isUploading: false,
            isShowUploadDialog: false,
            updateImageDate: {},
            selectedIds: [],
            selectedFileUrls: [],
            isBulkOperation:false,
            isSelectAll:false,
            pcJsonUrl:null,
            dialogVisible:false,
            CommonDialogCesiumVisible:true,
        };
    },
    computed: {
        ...mapState([
            "OrthdataloadComplete",
            "now_upload_fileid",
            "overall_isuploading",
        ])
    },
    watch: {
        OrthdataloadComplete(nextValue) { 
            if (nextValue) {
                this.$refs.PCupload.loadAllfilenames();
                this.commonGetOrthList(this.orderField,this.form);
            }
        },
        gridOrlist(message){
            console.log("message",message);
            if(message == true){
                this.pageSize = 10;
                this.commonGetOrthList(this.orderField,this.form);
            }else{
                this.pageSize = 8;
                this.commonGetOrthList(this.orderField,this.form);
            }
        }
    },
    created() {
        this.commonGetOrthList(this.orderField,this.form);
    },
    methods: {
        ...mapMutations([
            "addFiles",
            "showGlobalUploader",
            "setOrhDataUploadComplete",
            "set_overall_isuploading",
        ]),
        handleSelectionChange(selecedList) {
            this.selectedIds = selecedList.map(item => item.id);
            this.selectedFileUrls = selecedList.map(item => ({
                fileUrl: item.fileUrl,
                fileName: item.fileName
            }));
        },
        search(upload_form) {
            try {
                const { unitValue, keywords, dataValue, level } = upload_form;
                const [startTime, endTime] = dataValue;
                this.form = {
                    startTime,
                    endTime,
                    region: level.length ? JSON.stringify(level) : undefined,
                    unitId: unitValue,
                    name: keywords
                };
                this.pageNo = 1;
                this.commonGetOrthList(this.orderField,this.form);
            } catch (e) {
                console.log(e);
                this.$message.error("查询错误请重试！");
            }
        },
        reset() {
            try {
                this.form = null;
                this.pageNo = 1;
                this.commonGetOrthList(this.orderField,this.form);
            } catch (e) {
                console.log(e);
                this.$message.error("查询错误请重试！");
            }
        },
        handleUpload() {
            if(this.isUploading == false){
                this.isUpload = false;
            }
            this.isShowUploadDialog = true;
        },
        handleSeletedPonitCloudDownload() {
            this.commonDownloadPonitCloud(this.selectedFileUrls);
        },
        deleteSeletedPonitCloud() {
            if (!this.selectedIds.length) {
                return this.$message.warning("请勾选删除项！");
            }
            this.commonDeletPonitCloud(this.selectedIds);
        },
        async handleEdit(id,name,recordtime, myuintId, mytagId, mylng, mylat) {
            try {
                this.isUpload = true;
                this.isShowUploadDialog = true;
                
                this.imageName = name;
                this.myrecordTime = recordtime;
                this.myuintId = myuintId;
                this.mytagId = mytagId;
                this.mylng = mylng;
                this.mylat = mylat;
                
                this.editfileName = name;
                this.editId = id;
            } catch (error) {
                console.log(error);
                this.isUpload = false;
                this.$message.error("获取编辑接口失败请重试！");
            }
        },
        handleCopy(pointCloudItem) {
            let tableData = this.tableData.filter((item) => item.id==pointCloudItem );
            const oInput = document.createElement('input');
            oInput.setAttribute('readonly', 'readonly');
            oInput.setAttribute('value', `${this.wsBaseUrl}` + `${tableData[0].keyUrl}`);
            document.body.appendChild(oInput);
            oInput.select(); // 选择对象
            oInput.setSelectionRange(0, 9999);
            var copyornot = document.execCommand("Copy"); // 执行浏览器复制命令
            if(copyornot == true){
                this.$message.success("复制成功");
            }else{
                this.$message.error("复制失败");
            }
            document.body.removeChild(oInput);
        },
        handleDesc(pointCloudItem) {

            // debugger;
            
            /********暂时跑通逻辑*********/
            this.commonGetOrthList(this.orderField,this.form);

            let tableData = this.tableData.filter((item) => item.id==pointCloudItem )  
            
            console.log("tableData",tableData);

            this.layerRange = tableData[0].layerRange;
            this.dialogTitle = '点云预览';
            this.pcJsonUrl = tableData[0].keyUrl;//this.pcJsonUrl = `${tableData[0].keyUrl}`
            this.dialogVisible=true;
            this.CommonDialogCesiumVisible = true;
        },
        handleClose(done){
            this.dialogVisible=false;
            this.CommonDialogCesiumVisible = false;
        },
        handleDownload(pointCloudItem) {
            this.commonDownloadPonitCloud(pointCloudItem);
        },
        handleDel(pointCloudItem) {
            console.log("pointCloudItem",pointCloudItem);
            this.commonDeletPonitCloud([pointCloudItem[0]]);
        },
        async handleUploadDialogConfirm(uploadFormData, isEdit) {
            const file = {};
            for (let [key, value] of uploadFormData.entries()) {
                file[key] = value;
            }
            this.isShowUploadDialog = false;
            if (isEdit) {
                this.imageName = file.name;
                this.mylng = file.lng;
                this.mylat = file.lat;
                this.mytagId = file.tagId;
                this.myuintId = file.unitId;
                this.myrecordTime = file.recordTime;

                const { code, msg } = await this.$post(
                    "/part/upload/file/update",
                    {
                        name: this.imageName,
                        type: 2,
                        id: this.editId,
                        lat: this.mylat,
                        log: this.mylng,
                        tagId: this.mytagId,
                        unitId: this.myuintId,
                        recordTime: this.myrecordTime
                    },
                    config
                );
                if (code === 20000) {
                    this.pageNo = 1;
                    this.commonGetOrthList(this.orderField,this.form);
                } else {
                    this.$message.error(msg);
                }
                return;
            }
            this.isUploading = true;
            this.addFiles({
                ...file,
                type: 2,
                fileName: file.file.name,
                totalSize: file.size
            }); 
            this.showGlobalUploader();
        },
        handleUploadDialogCancel() {
            console.log("isUploading",this.isUploading);
            if(this.isUploading == false){
                this.isUpload = false;
            }
            this.isShowUploadDialog = false;
        },
        async commonDownloadPonitCloud(fileUrls) {
            this.tableData.map(item => {
                for (let index = 0; index < fileUrls.length; index++) {
                    const element = fileUrls[index];
                    console.log("element",element);
                    if(element == item.id){
                        console.log("download url",`${this.wsBaseUrl}`+item.fileUrl);

                        var tempwindow = window.open("http://" + `${this.wsBaseUrl}`+item.fileUrl,'_blank');
                    }
                }
            })
        },
        commonDeletPonitCloud(ids) {
            this.$confirm("此操作将永久删除该点云数据, 是否继续?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning"
            }).then(async () => {
                try {
                    
                    this.isLoading = true;
                    // debugger;
                    const { code, msg } = await this.axios.delete(
                        "/part/upload/file/delete",
                        {
                            data: ids
                        }
                    );
                    if (code === 20000) {
                        this.isLoading = false;
                        this.$message.success("删除点云数据成功");
                        this.commonGetOrthList(this.orderField,this.form);
                    } else {
                        this.$message.error(msg);
                    }
                } catch (e) {
                    this.$message.error("删除点云数据失败，请重试！");
                }
            });
        },
        commonPageChange(curPageNo) {
            this.pageNo = curPageNo;
            this.commonGetOrthList(this.orderField,this.form);
        },
        commonGetOrthList(order, upload_form) {
            var thisorder;
            if(order == 0){
                thisorder = "name";
            }else if(order == 1){
                thisorder = "file_size";
            }else{
                thisorder = "record_time"; //create_time是创建时间，record_time是记录时间(可修改)
            }

            this.isLoading = true;
            this.setOrhDataUploadComplete(false);

            const data = {
                ...upload_form,
                type: 2,
                orderField: thisorder, //name:用户命名的名字，file_name:文件的名字，file_size:文件大小，create_time:文件创建时间
                isAsc: false //isAsc为true为升序  false为降序
            };
            this.$post(
                `/part/upload/file/list/${this.pageNo}/${this.pageSize}`,
                data,
                config
            )
            .then(({ code, param, msg }) => {
                this.isLoading = false;
                if (code === 20000) {
                    console.log("param",param);
                    const {
                        page: { totalCount = 0, list = [] } = {}
                    } = param;

                    this.total = totalCount;
                    console.log("list",list);
                    this.tableData = list.map(item => ({
                        ...item,
                    }));

                    if(this.isUploading == true){
                        this.getMapswithoutVisualization();
                    }

                } else {
                    this.$message.error(msg);
                }
            })
            .catch(e => {
                this.isLoading = false;
                this.$message.error("获取用户列表错误");
            });
        },
        async getThumbnail() {
            try {
                let picture = await new html2canvas(document.getElementById('newCesiumContainer'));
                let pic = picture.toDataURL("image/png");

                const url = "/part/upload/file/upload/picFile"; //缩略图上传地址

                let formData = new FormData();//通过formdata上传
                formData.append('binary', pic);
                formData.append('id',this.now_upload_fileid);

                const { code, param, msg } = await this.$post(url, formData, {
                    "Content-Type": "multipart/form-data"
                });

                if (code === 20000) {
                    this.isUploading = false;
                    this.commonGetOrthList(this.orderField,this.form);
                    this.$message.success("上传成功！");
                    this.isUploading = false;
                    this.dialogVisible=false;
                    this.CommonDialogCesiumVisible = false;
                } else {
                    this.$message.success("上传缩略图失败！");
                    this.isUploading = false;
                    this.dialogVisible=false;
                    this.CommonDialogCesiumVisible = false;
                }
                this.set_overall_isuploading(false);
            } catch (e) {
                this.isUploading = false;
                this.dialogVisible=false;
                this.CommonDialogCesiumVisible = false;
                this.$message.error("查询错误请重试！");
                this.set_overall_isuploading(false);
            }
        },
        async getMapswithoutVisualization() {
            try{
                let showdata = this.tableData.filter((item) => item.id==this.now_upload_fileid );

                this.dialogTitle = '点云预览';
                this.pcJsonUrl = showdata[0].keyUrl;
                this.layerRange = showdata[0].layerRange;
                this.dialogVisible=true;
                this.CommonDialogCesiumVisible = true;
            }catch(e){
                
            }
        },
        handleSort(orderfield){
            this.orderField = orderfield;
            this.commonGetOrthList(orderfield,this.form);
        },
        bulkOperation(flag) {
            this.isBulkOperation = flag;
        },
        selectAll(isSelectAll) {
            this.isSelectAll = isSelectAll;
        },
        handleSelectItem(selectItems) {
            this.selectItems = selectItems;
            if (this.selectItems.length == this.tableData.length) {
                this.isSelectAll = true;
            }else{
                this.isSelectAll = false;
            }
        },
        download() {
            this.selectItems.forEach(item => {
                var tempwindow =window.open(window.gUrl.PIC_URL+item.fileUrl,'_blank');
            });
        },
        async del() {
            if (!this.selectItems.length) {
                this.$message.warning("请选择删除项！");
                return;
            }
            try {
                this.commonDeletPonitCloud(
                    this.selectItems.map(item => item.id)
                );
            } catch (e) {
                this.$message.error("删除失败，请重试！");
            }
        },
        changelayout(value){
            // debugger;
            this.gridOrlist = value;
        }
    }
};
</script>
<style lang="scss">
.button-i{
    display: flex;
    justify-content: flex-end;
    margin-right:20px;
    // margin: .1rem .2rem;
}
.point-cloud {
    position: relative;
    display: flex;
    height: 100%;
    padding: 0.16rem;
    color: rgba(255, 255, 255, 0.8);
    background-color: (0,0,0,0);

    .el-table {
        max-height: 8.2rem;
        overflow: auto;
        color: rgba(255, 255, 255, 0.8);
        background-color: transparent;
        &::-webkit-scrollbar {
            width: 0.05rem;
            height: 0.4rem;
        }
        &::-webkit-scrollbar-thumb {
            border-radius: 0.1rem;
            @include backgroundColor("op2MainColor");
        }
        &::-webkit-scrollbar-track {
            opacity: 0;
        }
        thead {
            color: rgba(255, 255, 255, 0.8);
            background-color: #051d28;
            th,
            tr {
                @include backgroundColor("op04MainColor")
            }
        }
        tbody {
            th,
            tr {
                background-color: #051d28;
            }
            .el-table__row {
                &:hover {
                    > td {
                        @include backgroundColor("op04MainColor")
                    }
                }
            }
        }
    }

    .el-table--border,
    .el-table--group {
        @include borderSolid(1px, "op1MainColor");
        border-bottom: none;
    }
    .el-table--border {
        td,
        th {
            @include borderSolidRight(1px, "op1MainColor");
            @include borderSolidBottom(1px, "op1MainColor");
        }
        &::after,
        &::before {
            background-color: transparent;
        }
    }

    .el-table__empty-block {
        @include borderSolidBottom(1px, "op1MainColor");
    }

    .el-checkbox__inner {
        @include borderColor("op6MainColor");
        background-color: transparent;
    }

    .el-checkbox__input.is-checked .el-checkbox__inner,
    .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        @include backgroundColor("mainColor");
        @include borderColor("op6MainColor");
        &::after {
            border-color: #000;
        }
    }
    .el-checkbox__input.is-checked + .el-checkbox__label {
        color: #fff;
    }

    .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        &::before {
            background-color: #000;
        }
    }

    .el-checkbox__input.is-focus .el-checkbox__inner {
        @include borderColor("op6MainColor");
    }

    .el-input {
        background-color: #051d28;
        .el-input__inner {
            color: rgba(255, 255, 255, 1);
            @include borderSolid(1px, "op2MainColor");
            background-color: #051d28 !important;
        }
    }

    .el-textarea {
        background-color: #051d28;
        .el-textarea__inner {
            color: rgba(255, 255, 255, 1);
            @include borderSolid(1px, "op2MainColor");
            background-color: #051d28 !important;
        }
    }
    .el-dialog {
        width:1130;
        .el-dialog__header{
            background-color: #051d28;
           
        }
        .el-dialog__body{
            background-color: #051d28;
            padding: 0 0 0 0;
            // height: 540px;
        }
    }
    .el-pagination {
        position: absolute;
        bottom: 0.4rem;
        right: 46%;
        background-color: transparent !important;
        .el-pager {
            li {
                color: rgba(255, 255, 255, 0.8);
                background-color: transparent;
                &:hover {
                    @include fontColor("mainColor");
                }
            }
            .active {
                @include fontColor("mainColor");
            }
        }
        .btn-prev,
        .btn-next {
            background-color: transparent;
            color: rgba(255, 255, 255, 0.8);
            &:hover {
                @include fontColor("mainColor");
            }
        }
    }
    .el-button {
        background-color: #051d28;
        @include borderSolid(1px, "op2MainColor");
    }
    .el-button--default {
        @include fontColor("mainColor");
    }
    .common-title {
        height: 0.4rem;
        display: flex;
        padding: 0 0.16rem;
        align-items: center;
        @include borderSolidBottom(1px, "op2MainColor");
        justify-content: space-between;
        @include backgroundColor("op04MainColor")
    }
    .accont-list {
        width: 100%;
        overflow: auto;
        .accont-search {
            display: flex;
            margin-top: 0.16rem;
            .el-input {
                width: 2.4rem;
                margin: 0 0.16rem 0 0.16rem;
            }

            //   .el-select {
            //     margin-right: 0.16rem;
            //   }

            .el-button {
                padding-left: 0.3rem;
                padding-right: 0.3rem;
                font-size: 0.14rem;
            }

            .serach {
                color: #000;
                @include backgroundColor("mainColor");
            }
        }
    }
    .accont-manage-btn-container {
        margin: 0 0.16rem 0.16rem 0.16rem;
        .delete {
            padding-right: 0.3rem;
            padding-left: 0.3rem;
            border-color: rgba(254, 55, 55, 1);
            color: rgba(254, 55, 55, 1);
        }
    }

    .account-manage-table {
        margin: 0 0.16rem;
    }

    .el-date-editor.el-input__inner {
        @include borderColor("op6MainColor");
        background-color: transparent;
        .el-range-input {
            background-color: transparent;
            color: #fff;
        }
        .el-range-separator {
            color: #c0c4cc;
        }
    }
    .cesiumContainer {
        width: 100%;
        height:100%;
    }
    .el-dialog__title{
        color:white
    }
}
</style>