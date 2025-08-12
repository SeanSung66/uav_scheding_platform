<template>
    <div class="parnorama">
        <CommonSearch v-if="isShowSearch" @handle-search="handleSearch" @handle-reset="handleReset" />
        <CommonOperate
            :isPanorama="true"
            @handle-upload="handleUpload"
            @bulk-operation="bulkOperation"
            @select-all="selectAll"
            @remove-all="removeAll"
            @download="download"
            @handle-panos-desc="handlePanosDesc"
            @del="del"
        />
        <div class="content">
            <CommonDataContent
                :isPanorama="true"
                :isSelectAll="isSelectAll"
                :isRemoveAll="isRemoveAll"
                :isBulkOperation="isBulkOperation"
                :imgageDataList="imgageDataList"
                @handle-desc="handleDesc"
                @handle-edit="handleEdit"
                @handle-del="handleDel"
                @handle-select-item="handleSelectItem"
            />
        </div>

        <ManagePanoramaDesc
            v-if="isShowPanoramaDesc"
            :panosDescItems="selectItems"
            :paroramaInfo="updateImageDate"
            @panorama-desc-back="parnoramaDescBack"
        />

        <CommonUploadDialog
            :isUpload="isUpload"
            :isUploading="isUploading"
            :isShowUploadDialog="isShowUploadDialog"
            :updateImageDate="updateImageDate"
            @handle-upload-dialog-cancel="handleUploadDialogCancel"
            @handle-upload-dialog-confirm="handleUploadDialogConfirm"
        />

        <el-pagination
            layout="prev, pager, next"
            :total="imgageDataTotal"
            :current-page="curPage"
            :page-size="pageSize"
            @current-change="handleCurrentChange"
        >
        </el-pagination>
    </div>
</template>

<script>
import CommonSearch from "./common/CommonSearch";
import CommonOperate from "./common/CommonOperate";
import CommonDataContent from "./common/CommonDataContent";
import CommonUploadDialog from "./common/CommonUploadDialog";
import ManagePanoramaDesc from "./ManagePanoramaDesc";
import levelJson from "../level.json";
import { findLevelJsonName } from "../unit";

export default {
    props: {
        isShowSearch: {
            type: Boolean,
            default: true
        }
    } ,
    components: {
        CommonSearch,
        CommonOperate,
        CommonDataContent,
        CommonUploadDialog,
        ManagePanoramaDesc
    },
    data() {
        return {
            isUpload: false,
            isUploading: false,
            isShowUploadDialog: false,
            isBulkOperation: false,
            isSelectAll: null,
            isRemoveAll: false,
            imgageDataList: [],
            imgageDataTotal: 0,
            selectItems: [],
            zipUrl: "",
            curPage: 0,
            pageSize: 12,
            payload: null,
            updateImageDate: {},
            isShowPanoramaDesc: false
        };
    },
    async created() {
        try {
            await this.getImageDataList();
        } catch (e) {
            this.$message.error("获取数据错误，请重试！");
        }
    },
    methods: {
        async handleSearch(form) {
            try {
                const { unitValue, keywords, dataValue, level } = form;
                const [startTime, endTime] = dataValue;
                this.payload = {
                    startTime,
                    endTime,
                    region: level.length ? level.toString() : undefined,
                    unitId: unitValue,
                    name: keywords
                };
                this.curPage = 1;
                await this.getImageDataList(this.payload);
            } catch (e) {
                console.log(e);
                this.$message.error("查询错误请重试！");
            }
        },
        async handleReset() {
            try {
                this.curPage = 1;
                this.payload = null;
                await this.getImageDataList();
            } catch (e) {
                console.log(e);
                this.$message.error("查询错误请重试！");
            }
        },
        handleUpload() {
            this.isUpload = false;
            this.isShowUploadDialog = true;
        },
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
        download() {
            this.selectItems.forEach(item => {
                const downloadFileA = document.createElement("a");
                document.body.append(downloadFileA);
                downloadFileA.href = `${window.location.origin}${
                    item.zipUrl
                }`;
                downloadFileA.download = item.zipName;
                downloadFileA.rel = "noopener noreferrer";
                downloadFileA.click();
                document.body.removeChild(downloadFileA);
            });
        },
        handlePanosDesc() {
            if (this.selectItems.length) {
                this.isShowPanoramaDesc = true;
            }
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
        handleUploadDialogCancel() {
            this.isUpload = false;
            this.isShowUploadDialog = false;
        },
        async handleUploadDialogConfirm(formData, isUpload) {
            this.isUploading = true;
            const url = isUpload ? "/imageData/update" : "/imageData/add";
            try {
                const { code, param, msg } = await this.$post(url, formData, {
                    "Content-type": "multipart/form-data"
                });
                if (code === 20000) {
                    this.isUploading = false;
                    this.$message.success("上传成功！");
                    await this.getImageDataList();
                    this.isShowUploadDialog = false;
                } else {
                    this.isUploading = false;
                    this.$message.error(msg);
                }
            } catch (e) {
                console.log(e);
                this.isUploading = false;
                this.$message.error("未知错误，请联系管理员！");
            }
        },
        async handleDesc(id) {
            try {
                await this.getImageDataDesc({ id, isEdit: false });
            } catch (e) {
                console.log(e);
                this.$message.error("查询详情错误，请重试！");
            }
        },
        async handleEdit(id) {
            try {
                await this.getImageDataDesc({ id, isEdit: true });
            } catch (e) {
                console.log(e);
                this.$message.error("查询详情错误，请重试！");
            }
        },
        async handleDel(ids) {
            if (!ids.length) {
                this.$message.warning("请选择要删除项！");
                return;
            }
            try {
                await this.delImageDataItems(ids);
            } catch (e) {
                console.log(e);
                this.$message.error("删除数据失败，请重试！");
            }
        },
        handleSelectItem(selectItems) {
            this.selectItems = selectItems;
            this.isSelectAll = false;
            this.isRemoveAll = false;
        },
        parnoramaDescBack() {
            this.isShowPanoramaDesc = false;
        },
        async handleCurrentChange(curPage) {
            try {
                this.curPage = curPage;
                await this.getImageDataList(this.payload || {});
            } catch (e) {
                this.$message.error("查询数据错误请重试");
            }
        },
        async getImageDataList(payload) {
            const loading = this.$loading({
                lock: true,
                background: "rgba(0, 0, 0, 0.7)"
            });
            try {
                const { code, param, msg } = await this.$post(
                    "/imageData/list",
                    {
                        ...payload,
                        pageNo: this.curPage,
                        pageSize: this.pageSize
                    },
                    { "Content-type": "application/json" }
                );
                loading.close();
                if (code === 20000) {
                    const {
                        page: { list, totalCount }
                    } = param;
                    this.imgageDataList = list.map(item => ({
                        ...item,
                        regionName: findLevelJsonName(item.region, levelJson)
                    }));
                    console.log(this.imgageDataList);
                    this.imgageDataTotal = totalCount;
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                console.log(e);
                loading.close();
                this.$message.error("未知错误，请联系管理员！");
            }
        },
        async getImageDataDesc({ id, isEdit }) {
            try {
                const {
                    code,
                    param: { imageData = {} },
                    msg
                } = await this.$get(`/imageData/info/${id}`);
                if (code === 20000) {
                    if (isEdit) {
                        this.isUpload = true;
                        this.isShowUploadDialog = true;
                    } else {
                        this.isShowPanoramaDesc = true;
                    }
                    this.updateImageDate = {
                        ...imageData,
                        regionName: findLevelJsonName(
                            imageData.region,
                            levelJson
                        )
                    };
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                console.log(e);
                this.$message.error("查询详情错误，请重试！");
            }
        },
        async delImageDataItems(ids) {
            const loading = this.$loading({
                lock: true,
                background: "rgba(0, 0, 0, 0.7)"
            });
            try {
                const {
                    code,
                    param,
                    msg
                } = await this.axios.delete("/imageData/delete", { data: ids });
                loading.close();
                if (code === 20000) {
                    this.$message.success("删除成功！");
                    await this.getImageDataList();
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                console.log(e);
                loading.close();
                this.$message.error("未知错误，请联系管理员！");
            }
        }
    }
};
</script>

<style lang="scss">
.parnorama {
    position: relative;
    height: 100%;
    padding: 0.16rem;
    // background-color: #051d28;
    .el-pagination {
        position: absolute;
        bottom: 1.2rem;
        right: 0.1rem;
        .el-pager li {
            color: #fff;
            background-color: transparent;
        }
        .active {
            @include fontColor("mainColor", important);
        }
        .btn-next,
        .btn-prev {
            color: #fff;
            background-color: transparent;
        }
    }
}
</style>