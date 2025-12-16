/**
 * 网络请求封装模块
 * 功能：
 * 1. 封装wx.request，统一处理请求
 * 2. 自动添加JWT token到请求头
 * 3. 统一错误处理
 * 4. 统一响应格式处理
 */

// 后端服务器基础地址
const BASE_URL = 'http://localhost:8080'

/**
 * 封装的网络请求方法
 * @param {Object} options 请求配置
 * @param {String} options.url 请求地址（相对路径）
 * @param {String} options.method 请求方法（GET/POST/PUT/DELETE）
 * @param {Object} options.data 请求数据
 * @param {Boolean} options.needAuth 是否需要token认证，默认false
 * @returns {Promise} 返回Promise对象
 */
function request(options) {
  return new Promise((resolve, reject) => {
    // 构建完整的请求URL
    const url = BASE_URL + options.url
    
    // 构建请求头
    const header = {
      'Content-Type': 'application/json'
    }
    
    // 如果需要认证，添加token到请求头
    if (options.needAuth) {
      const token = wx.getStorageSync('token')
      if (token) {
        header['Authorization'] = 'Bearer ' + token
      } else {
        // 如果需要认证但没有token，提示用户登录
        wx.showToast({
          title: '请先登录',
          icon: 'none'
        })
        // 跳转到登录页面
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/login/login'
          })
        }, 1500)
        reject(new Error('未登录'))
        return
      }
    }
    
    // 显示加载提示
    wx.showLoading({
      title: '加载中...',
      mask: true
    })
    
    // 发送请求
    wx.request({
      url: url,
      method: options.method || 'GET',
      data: options.data || {},
      header: header,
      success: (res) => {
        // 隐藏加载提示
        wx.hideLoading()
        
        // 检查HTTP状态码
        if (res.statusCode === 200) {
          // 检查业务状态码
          if (res.data.status === 200) {
            // 请求成功
            resolve(res.data)
          } else {
            // 业务错误
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none',
              duration: 2000
            })
            reject(res.data)
          }
        } else if (res.statusCode === 401) {
          // token过期或无效
          wx.showToast({
            title: '登录已过期，请重新登录',
            icon: 'none'
          })
          // 清除token
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          // 跳转到登录页
          setTimeout(() => {
            wx.navigateTo({
              url: '/pages/login/login'
            })
          }, 1500)
          reject(new Error('未授权'))
        } else {
          // 其他HTTP错误
          wx.showToast({
            title: '网络错误：' + res.statusCode,
            icon: 'none'
          })
          reject(new Error('HTTP错误：' + res.statusCode))
        }
      },
      fail: (err) => {
        // 隐藏加载提示
        wx.hideLoading()
        
        // 网络错误
        wx.showToast({
          title: '网络连接失败',
          icon: 'none',
          duration: 2000
        })
        
        console.error('网络请求失败：', err)
        reject(err)
      }
    })
  })
}

/**
 * GET请求
 */
function get(url, data = {}, needAuth = false) {
  return request({
    url: url,
    method: 'GET',
    data: data,
    needAuth: needAuth
  })
}

/**
 * POST请求
 */
function post(url, data = {}, needAuth = false) {
  return request({
    url: url,
    method: 'POST',
    data: data,
    needAuth: needAuth
  })
}

/**
 * PUT请求
 */
function put(url, data = {}, needAuth = false) {
  return request({
    url: url,
    method: 'PUT',
    data: data,
    needAuth: needAuth
  })
}

/**
 * DELETE请求
 */
function del(url, data = {}, needAuth = false) {
  return request({
    url: url,
    method: 'DELETE',
    data: data,
    needAuth: needAuth
  })
}

// 导出方法
module.exports = {
  request,
  get,
  post,
  put,
  del,
  BASE_URL
}
