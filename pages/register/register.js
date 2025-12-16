/**
 * 用户注册页面逻辑
 */

const api = require('../../utils/api.js')
const auth = require('../../utils/auth.js')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 注册表单数据
    formData: {
      username: '',      // 邮箱地址
      password: '',      // 密码
      realName: '',      // 真实姓名
      phone: '',         // 手机号码
      gender: 'M',       // 性别，默认男
      roleCode: ''       // 角色代码
    },
    
    // 性别选项
    genderItems: [
      { name: 'M', value: '男' },
      { name: 'F', value: '女' }
    ],
    
    // 角色列表
    roles: [],
    selectedRoleName: '请选择角色',
    // 加载状态
    loading: false,
    
    // 错误信息
    errorMessage: '',
    
    // 成功信息
    successMessage: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('注册页面加载')
    
    // 检查是否已登录，如果已登录则跳转到首页
    if (auth.isLoggedIn()) {
      wx.showToast({
        title: '您已登录',
        icon: 'success',
        duration: 1500
      })
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
      return
    }
    
    // 加载角色列表
    this.loadRoles()
  },

  /**
   * 加载角色列表
   */
  loadRoles: function () {
    api.getRoles().then(res => {
      console.log('角色列表：', res.data)
      this.setData({
        roles: res.data
      })
    }).catch(err => {
      console.error('加载角色列表失败：', err)
      wx.showToast({
        title: '加载角色失败',
        icon: 'none'
      })
    })
  },

  /**
   * 输入框输入事件
   */
  onInputChange: function (e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`formData.${field}`]: value
    })
  },

  /**
   * 性别选择事件
   */
  onGenderChange: function (e) {
    this.setData({
      'formData.gender': e.detail.value
    })
  },

  /**
   * 角色选择事件
   */
  onRoleChange: function (e) {
    const index = e.detail.value
    const role = this.data.roles[index];
    const roleCode = this.data.roles[index].roleCode
    console.log('选择的索引：',index);
    console.log('选择的角色：', role);
    if(role){
    this.setData({
      'formData.roleCode': roleCode,
      selectedRoleName: role.roleName
    })
  }},

  /**
   * 表单验证
   */
  validateForm: function () {
    const { username, password, realName, phone, roleCode } = this.data.formData
    
    // 验证邮箱
    if (!username) {
      this.showError('请输入邮箱地址')
      return false
    }
    
    // 邮箱格式验证
    const emailReg = /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/
    if (!emailReg.test(username)) {
      this.showError('邮箱格式不正确')
      return false
    }
    
    // 验证密码
    if (!password) {
      this.showError('请输入密码')
      return false
    }
    
    if (password.length < 6) {
      this.showError('密码长度至少6位')
      return false
    }
    
    // 验证真实姓名
    if (!realName) {
      this.showError('请输入真实姓名')
      return false
    }
    
    if (realName.length < 2 || realName.length > 50) {
      this.showError('真实姓名长度为2-50个字符')
      return false
    }
    
    // 验证手机号
    if (!phone) {
      this.showError('请输入手机号码')
      return false
    }
    
    const phoneReg = /^1[3-9]\d{9}$/
    if (!phoneReg.test(phone)) {
      this.showError('手机号格式不正确')
      return false
    }
    
    // 验证角色
    if (!roleCode) {
      this.showError('请选择注册角色')
      return false
    }
    
    return true
  },

  /**
   * 显示错误信息
   */
  showError: function (message) {
    this.setData({
      errorMessage: message,
      successMessage: ''
    })
    
    // 3秒后自动清除错误信息
    setTimeout(() => {
      this.setData({
        errorMessage: ''
      })
    }, 3000)
  },

  /**
   * 显示成功信息
   */
  showSuccess: function (message) {
    this.setData({
      successMessage: message,
      errorMessage: ''
    })
  },

  /**
   * 处理注册
   */
  handleRegister: function () {
    // 表单验证
    if (!this.validateForm()) {
      return
    }
    
    // 设置加载状态
    this.setData({
      loading: true,
      errorMessage: '',
      successMessage: ''
    })
    
    // 调用注册API
    api.register(this.data.formData)
      .then(res => {
        console.log('注册成功：', res)
        
        // 显示成功信息
        this.showSuccess(res.message + ' 3秒后跳转到登录页面...')
        
        // 3秒后跳转到登录页面
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/login/login'
          })
        }, 3000)
      })
      .catch(err => {
        console.error('注册失败：', err)
        this.showError(err.message || '注册失败，请重试')
      })
      .finally(() => {
        this.setData({
          loading: false
        })
      })
  },

  /**
   * 跳转到登录页面
   */
  goToLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  }
})
