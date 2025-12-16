/**
 * 用户登录页面逻辑
 */

const api = require('../../utils/api.js')
const auth = require('../../utils/auth.js')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 登录表单数据
    formData: {
      username: '',     // 邮箱地址
      password: ''      // 密码
    },
    
    // 加载状态
    loading: false,
    
    // 错误信息
    errorMessage: ''
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('登录页面加载')
    
    // 检查是否已登录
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
    }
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
   * 表单验证
   */
  validateForm: function () {
    const { username, password } = this.data.formData
    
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
    
    return true
  },

  /**
   * 显示错误信息
   */
  showError: function (message) {
    this.setData({
      errorMessage: message
    })
    
    // 3秒后自动清除错误信息
    setTimeout(() => {
      this.setData({
        errorMessage: ''
      })
    }, 3000)
  },

  /**
   * 处理登录
   */
  handleLogin: function () {
    // 表单验证
    if (!this.validateForm()) {
      return
    }
    
    // 设置加载状态
    this.setData({
      loading: true,
      errorMessage: ''
    })
    
    // 调用登录API
    api.login(this.data.formData)
      .then(res => {
        console.log('登录成功：', res)
        
        // 保存token和用户信息
        auth.setToken(res.data.token)
        auth.setUserInfo(res.data)
        
        // 更新全局用户信息
        const app = getApp()
        app.globalData.userInfo = res.data
        
        // 显示成功提示
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        })
        
        // 跳转到首页
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      })
      .catch(err => {
        console.error('登录失败：', err)
        this.showError(err.message || '登录失败，请检查用户名和密码')
      })
      .finally(() => {
        this.setData({
          loading: false
        })
      })
  },

  /**
   * 跳转到注册页面
   */
  goToRegister: function () {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  /**
   * 忘记密码（预留功能）
   */
  forgotPassword: function () {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  }
})
