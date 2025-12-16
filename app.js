/**
 * 小程序主文件
 * 管理小程序的全局逻辑和数据
 */

const auth = require('./utils/auth.js')

App({
  /**
   * 小程序初始化完成时触发，全局只触发一次
   */
  onLaunch: function () {
    console.log('小程序启动')
    
    // 检查登录状态
    const isLoggedIn = auth.isLoggedIn()
    console.log('用户登录状态：', isLoggedIn)
    
    if (isLoggedIn) {
      const userInfo = auth.getUserInfo()
      console.log('当前用户：', userInfo)
    }
    
    // 获取系统信息
    this.getSystemInfo()
  },

  /**
   * 小程序显示时触发
   */
  onShow: function () {
    console.log('小程序显示')
  },

  /**
   * 小程序隐藏时触发
   */
  onHide: function () {
    console.log('小程序隐藏')
  },

  /**
   * 获取系统信息
   */
  getSystemInfo: function () {
    wx.getSystemInfo({
      success: (res) => {
        this.globalData.systemInfo = res
        console.log('系统信息：', res)
      }
    })
  },

  /**
   * 全局数据
   */
  globalData: {
    baseUrl: 'http://localhost:8080',
    userInfo: null,      // 用户信息
    systemInfo: null,    // 系统信息
    cartCount: 0         // 购物车商品数量
  },
    // 封装 request 为 Promise
    request(options) {
      return new Promise((resolve, reject) => {
        wx.request({
          ...options,
          url: options.url.startsWith('http') 
            ? options.url 
            : this.globalData.baseUrl + options.url,
          success: (res) => {
            resolve(res)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    }
})
