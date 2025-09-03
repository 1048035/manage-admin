<template>
  <div class="app-container">
    <!-- <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form> -->

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
        >删除</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['fhconfig:banner:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="bannerList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="id" align="center" prop="id" v-if="true"/>
      <el-table-column label="国家" align="center" prop="countryName"/>
      <el-table-column label="项目" align="center" prop="projectName"/>
      <el-table-column label="有效期类型" align="center" prop="validType">
			  <template slot-scope="scope">
			    <dict-tag :options="dict.type.phone_valid_type" :value="scope.row.validType"/>
			  </template>
			</el-table-column>
      <el-table-column label="金额" align="center" prop="price"/>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
          <el-form-item label="国家"  prop="countryId">
              <el-select v-model="form.countryId" 
              filterable
              clearable
              remote
              @change="getCountry" 
              :remote-method="initCountryInside"                   
              placeholder="请选择国家">
                  <el-option v-for="item in tableDisCountryData" :value="item.countryId" :key="item.countryId" :label="item.countryName">{{item.countryName}}</el-option>
              </el-select>
          </el-form-item>
          <el-form-item label="项目" prop="projectId">
              <el-select v-model="form.projectId" 
              filterable
              clearable
              remote
              @change="getProject"                    
              placeholder="请选择项目">
                  <el-option v-for="item in tableCountryData" 
                  :value="item.projectId" 
                  :key="item.projectId" 
                  :label="item.projectName">{{item.projectName}}</el-option>
              </el-select>
          </el-form-item>
        <el-form-item label="有效期" prop="validType">
          <el-select v-model="form.validType" placeholder="请选择有效期">
            <el-option
              v-for="dict in dict.type.phone_valid_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            ></el-option>
          </el-select>
            
        </el-form-item>
        <el-form-item label="单价" prop="price">
          <el-input v-model="form.price" type="number" placeholder="请输入单价" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listBanner, getBanner, delBanner, addBanner, updateBanner,getProjectList,getCountryList } from "@/api/fhconfig/apipriceconfig";

export default {
  name: "Banner",
  dicts: ['sys_normal_disable','phone_valid_type'],
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 轮播图表格数据
      bannerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        // id: [
        //   { required: true, message: "id不能为空", trigger: "blur" }
        // ],
        // bannerUrl: [
        //   { required: true, message: "图片不能为空", trigger: "blur" }
        // ],
        // showStatus: [
        //   { required: true, message: "展示状态不能为空", trigger: "change" }
        // ],
      },
      tableCountryData: [],
      tableDisCountryData:[],
      countryId:"",
      projectId:""
    };
  },
  created() {
    this.getList();
    this.initCountryInside();
    this.initProjectInside();
  },
  methods: {
    /** 查询轮播图列表 */
    getList() {
      this.loading = true;
      listBanner(this.queryParams).then(response => {
        this.bannerList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
   initCountryInside() {
      this.loading = true;
      getCountryList().then(response => {
        this.tableDisCountryData = response.data;
        this.loading = false;
      });
    },
   initProjectInside() {
      this.loading = true;
      getProjectList().then(response => {
        this.tableCountryData = response.data;
        this.loading = false;
      });
    },
    getCountry(e) {
      console.log(e)
                this.countryId = e
            },
            getProject(e) {
      console.log(e)
                this.projectId = e
            },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: undefined,
        bannerUrl: undefined,
        showStatus: undefined,
        createTime: undefined,
        updateTime: undefined
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加产品价格配置";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const id = row.id || this.ids
      getBanner(id).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改产品价格配置";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.id != null) {
            updateBanner(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addBanner(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认记录为"' + ids + '"的数据项？').then(() => {
        this.loading = true;
        return delBanner(ids);
      }).then(() => {
        this.loading = false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).finally(() => {
        this.loading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('fhconfig/banner/export', {
        ...this.queryParams
      }, `banner_${new Date().getTime()}.xlsx`)
    }
  },
  

 
};
</script>
