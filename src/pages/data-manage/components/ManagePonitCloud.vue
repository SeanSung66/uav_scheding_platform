<template>
    <div class="point-cloud">
        <div class="accont-list">
            <div class="accont-search">
                <el-form ref="uploadForm" :model="form" :inline="true">
                    <el-form-item prop="name" :label-width="formLabelWidth">
                        <el-input
                            v-model="form.name"
                            placeholder="请输入名称"
                            autocomplete="off"
                        ></el-input>
                    </el-form-item>
                    <el-form-item prop="unit" :label-width="formLabelWidth">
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
                    </el-form-item>
                    <el-form-item :label-width="formLabelWidth">
                        <el-date-picker
                            v-model="form.dataValue"
                            type="daterange"
                            value-format="yyyy-MM-dd"
                            range-separator="至"
                            start-placeholder="开始日期"
                            end-placeholder="结束日期"
                        >
                        </el-date-picker>
                    </el-form-item>
                    <el-form-item prop="area" :label-width="formLabelWidth">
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
                    </el-form-item>
                </el-form>
                <div style="margin-top: 0.04rem">
                    <el-button size="small" class="serach" @click="search"
                        >查询</el-button
                    >
                    <el-button size="small" @click="reset">重置</el-button>
                </div>
            </div>
            <!-- <div class="accont-manage-btn-container">
                <el-button size="small" @click="handleUpload">上传</el-button>
                <el-button
                    size="small"
                    class="delete"
                    @click="deleteSeletedPonitCloud"
                    >批量删除</el-button
                >
            </div> -->

            <CommonOperate
                @bulk-operation="bulkOperation"
                @select-all="selectAll"
                @remove-all="removeAll"
                @download="download"
                @del="del"
            />

            <!-- 列表展示，暂不使用 -->
            <div class="account-manage-table" v-if="false">
                <el-table
                    :data="tableData"
                    border
                    v-loading="isLoading"
                    element-loading-background="rgba(5, 29, 40, .8)"
                    @selection-change="handleSelectionChange"
                >
                    <el-table-column
                        type="selection"
                        width="40"
                    ></el-table-column>
                    <el-table-column
                        prop="name"
                        label="点云名称"
                    ></el-table-column>
                    <el-table-column
                        prop="region"
                        label="地区"
                    ></el-table-column>
                    <el-table-column
                        prop="recordTime"
                        label="时间"
                    ></el-table-column>
                    <el-table-column
                        prop="unitName"
                        label="单位"
                    ></el-table-column>
                    <el-table-column label="操作" width="400">
                        <template slot-scope="scope">
                            <el-button
                                size="mini"
                                @click="handleEdit(scope.row)"
                                >编辑</el-button
                            >
                            <el-button
                                size="mini"
                                @click="handleDesc(scope.row)"
                                >详情</el-button
                            >
                            <el-button
                                size="mini"
                                @click="handleDownload(scope.row)"
                                >下载</el-button
                            >
                            <el-button
                                size="mini"
                                @click="handleDel(scope.row)"
                                >删除</el-button
                            >
                        </template>
                    </el-table-column>
                </el-table>
            </div>
            
            <!-- 缩略图展示 -->
            <CommonDataContent
                :isSelectAll="isSelectAll"
                :isRemoveAll="isRemoveAll"
                :isBulkOperation="isBulkOperation"
                :imgageDataList="tableData"
                @handle-desc="handleDesc"
                @handle-edit="handleEdit"
                @handle-del="handleDel"
                @handle-download="handleDownload"
                @handle-select-item="handleSelectItem"
            />
            <el-pagination
                layout="prev, pager, next"
                :total="total"
                :current-page="pageNo"
                :page-size="pageSize"
                @current-change="commonPageChange"
            ></el-pagination>
        </div>

        <CommonUploadDialog
            :isUpload="isUpload"
            :isUploading="isUploading"
            :isShowUploadDialog="isShowUploadDialog"
            :updateImageDate="updateImageDate"
            @handle-upload-dialog-cancel="handleUploadDialogCancel"
            @handle-upload-dialog-confirm="handleUploadDialogConfirm"
        />
    </div>
</template>
<script>
import CommonUploadDialog from "./common/CommonUploadDialog";
import CommonDataContent from "./common/CommonDataContent";
import CommonOperate from "./common/CommonOperate";

import levelJson from "../level.json";
import { findLevelJsonName } from "../unit";
import { mapState, mapMutations } from "vuex";

const config = {
    "Content-type": "application/json"
};

export default {
    name: "account-manage",
    components: {
        CommonUploadDialog,
        CommonDataContent,
        CommonOperate,
    },
    data() {
        return {
            isLoading: false,
            tableData: [],
            total: 0,
            pageSize: 10,
            pageNo: 1,
            form: {
                dataValue: "",
                name: "",
                area: "",
                unit: ""
            },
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
            isSelectAll: false,
            isRemoveAll: false,
            isBulkOperation: false,
            selectItems: [],

        };
    },
    computed: {
        ...mapState(["pointCloudUploadComplete"])
    },
    watch: {
        pointCloudUploadComplete(nextValue) {
            if (nextValue) {
                this.commonGetPonitCloudList();
            }
        }
    },
    created() {
        this.commonGetPonitCloudList();
    },
    methods: {
        ...mapMutations([
            "addFiles",
            "showGlobalUploader",
            "setpointCloudUploadComplete"
        ]),
        bulkOperation(flag) {
            this.isBulkOperation = flag;
        },
        selectAll(isSelectAll) {
            this.isSelectAll = isSelectAll;
            this.isRemoveAll = false;
        },
        removeAll(isRemoveAll) {
            this.isRemoveAll = isRemoveAll;
        },
        handleSelectItem(selectItems) {
            this.selectItems = selectItems;
            this.isSelectAll = false;
            this.isRemoveAll = false;
        },
        download() {
            this.selectItems.forEach(item => {
               this.downloadItem(item)
            });
        },
        downloadItem(item) {
            const downloadFileA = document.createElement("a");
            document.body.append(downloadFileA);
            downloadFileA.href = `${window.location.origin}${
                item.fileUrl
            }`;
            downloadFileA.download = item.name + '.zip';
            downloadFileA.rel = "noopener noreferrer";
            downloadFileA.click();
            document.body.removeChild(downloadFileA);
        },
        async del() {
            if (!this.selectItems.length) {
                this.$message.warning("请选择删除项！");
                return;
            }
            try {
                await this.delImageDataItems(
                    this.selectItems.map(item => item.id)
                );
            } catch (e) {
                this.$message.error("删除失败，请重试！");
            }
        },
        
        handleSelectionChange(selecedList) {
            this.selectedIds = selecedList.map(item => item.id);
            this.selectedFileUrls = selecedList.map(item => ({
                fileUrl: item.fileUrl,
                fileName: item.fileName
            }));
        },
        async handleUnitFocus() {
            if (this.unitOptions.length) return;
            this.unitLoading = true;
            try {
                const res = await this.$post(
                    "/sysUnit/listSysUnitBy",
                    {},
                    { "Content-type": "application/json" }
                );
                if (res.code === 20000) {
                    this.unitLoading = false;
                    this.unitOptions = res.param.sysUnitEntityIPage.records;
                } else {
                    this.$message.error(res.msg);
                }
            } catch (e) {
                console.log(e);
                this.unitLoading = false;
                this.$message.error("获取单位列表错误");
            }
        },
        search() {
            this.pageNo = 1;
            this.commonGetPonitCloudList();
        },
        reset() {
            this.form = {
                dataValue: "",
                name: "",
                lat: "",
                lng: "",
                area: "",
                unit: ""
            };
            this.pageNo = 1;
            this.commonGetPonitCloudList();
        },

        handleUpload() {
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
        async handleEdit(id, pointCloudItem) {
            try {
                const {
                    code,
                    param: { fileInfoEntity = {} },
                    msg
                } = await this.$get(
                    `/part/upload/file/info/${pointCloudItem.id}`
                );
                if (code === 20000) {
                    this.isUpload = true;
                    this.isShowUploadDialog = true;
                    this.updateImageDate = {
                        ...fileInfoEntity,
                        regionName: findLevelJsonName(
                            fileInfoEntity.region,
                            levelJson
                        )
                    };
                } else {
                    this.isUpload = false;
                    this.$message.error(msg);
                }
            } catch (error) {
                console.log(error);
                this.isUpload = false;
                this.$message.error("获取编辑接口失败请重试！");
            }
        },
        handleDesc(id, pointCloudItem) {
          console.log(id, pointCloudItem);
            window.open(
                window.location.origin +
                    `/#/ponit-cloud-desc?modalUrl=${pointCloudItem.keyUrl}`
            );
        },
        handleDownload(id, pointCloudItem) {
            this.commonDownloadPonitCloud([{ ...pointCloudItem }]);
        },
        handleDel(id, pointCloudItem) {
            this.commonDeletPonitCloud([pointCloudItem.id]);
        },
        async handleUploadDialogConfirm(uploadFormData, isEdit) {
            const file = {};
            for (let [key, value] of uploadFormData.entries()) {
                file[key] = value;
            }
            this.isShowUploadDialog = false;
            if (isEdit) {
                const { code, msg } = await this.$post(
                    "/part/upload/file/update",
                    { ...file },
                    config
                );
                if (code === 20000) {
                    this.pageNo = 1;
                    this.commonGetPonitCloudList();
                } else {
                    this.$message.error(msg);
                }
                return;
            }

            this.addFiles({
                ...file,
                fileName: file.file.name,
                totalSize: file.file.size
            });

            this.showGlobalUploader();
        },
        handleUploadDialogCancel() {
            this.isUpload = false;
            this.isShowUploadDialog = false;
        },
        async commonDownloadPonitCloud(fileUrls) {
          console.log(fileUrls);
            for (let item of fileUrls) {
                this.downloadItem(item)
                // var tempwindow=window.open('_blank');
                // tempwindow.location= window.location.origin+item.fileUrl;
            }
        },
        commonDeletPonitCloud(ids) {
            this.$confirm("此操作将永久删除该点云数据, 是否继续?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning"
            }).then(async () => {
                try {
                    this.isLoading = true;
                    const { code, msg } = await this.axios.delete(
                        "/part/upload/file/delete",
                        {
                            data: ids
                        }
                    );
                    if (code === 20000) {
                        this.isLoading = false;
                        this.$message.success("删除点云数据成功");
                        this.commonGetPonitCloudList();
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
            this.commonGetPonitCloudList();
        },
        commonGetPonitCloudList() {
            this.isLoading = true;
            this.setpointCloudUploadComplete(false);
            const {
                area,
                dataValue: [startTime, endTime],
                name,
                unit
            } = this.form;
            const data = {
                name,
                startTime,
                endTime,
                type: 3,
                unitId: unit,
                region: area && JSON.stringify(area)
            };
            this.$post(
                `/part/upload/file/list/${this.pageNo}/${this.pageSize}`,
                data,
                config
            )
                .then(({ code, param, msg }) => {
                    this.isLoading = false;
                    if (code === 20000) {
                        const {
                            page: { totalCount = 0, list = [] } = {}
                        } = param;
                        this.total = totalCount;
                        this.tableData = list.map(item => ({
                            ...item,
                            region: findLevelJsonName(
                                item.region,
                                levelJson,
                                "/"
                            )
                        }));
                        console.log(this.tableData);
                    } else {
                        this.$message.error(msg);
                    }
                })
                .catch(e => {
                    this.isLoading = false;
                    this.$message.error("获取用户列表错误");
                });
        }
    }
};
</script>
<style lang="scss">
.point-cloud {
    position: relative;
    display: flex;
    height: 100%;
    padding: 0.16rem;
    color: rgba(255, 255, 255, 0.8);
    // background-color: #051d28;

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
        // background-color: #051d28;
        .el-input__inner {
            color: rgba(255, 255, 255, 1);
            @include borderSolid(1px, "op2MainColor");
            // background-color: #051d28 !important;
        }
    }

    .el-textarea {
        // background-color: #051d28;
        .el-textarea__inner {
            color: rgba(255, 255, 255, 1);
            @include borderSolid(1px, "op2MainColor");
            // background-color: #051d28 !important;
        }
    }

    .el-pagination {
        position: absolute;
        bottom: 1.2rem;
        right: 0.1rem;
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
        // background-color: #051d28;
        background-color: transparent;
        // @include fontColor("mainColor");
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
}
</style>