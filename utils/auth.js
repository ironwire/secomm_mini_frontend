/**
 * 认证工具模块
 * 功能：
 * 1. Token的存储和获取
 * 2. 用户信息的存储和获取
 * 3. 登录状态检查
 * 4. 退出登录
 */

/**
 * 保存token到本地存储
 * @param {String} token JWT token
 */
function setToken(token) {
  try {
    wx.setStorageSync('token', token)
    console.log('Token保存成功')
  } catch (error) {
    console.error('Token保存失败：', error)
  }
}

/**
 * 获取本地存储的token
 * @returns {String|null} 返回token或null
 */
function getToken() {
  try {
    const token = wx.getStorageSync('token')
    return token || null
  } catch (error) {
    console.error('Token获取失败：', error)
    return null
  }
}

/**
 * 删除本地存储的token
 */
function removeToken() {
  try {
    wx.removeStorageSync('token')
    console.log('Token已删除')
  } catch (error) {
    console.error('Token删除失败：', error)
  }
}

/**
 * 保存用户信息到本地存储
 * @param {Object} userInfo 用户信息对象
 */
function setUserInfo(userInfo) {
  try {
    wx.setStorageSync('userInfo', JSON.stringify(userInfo))
    console.log('用户信息保存成功')
  } catch (error) {
    console.error('用户信息保存失败：', error)
  }
}

/**
 * 获取本地存储的用户信息
 * @returns {Object|null} 返回用户信息对象或null
 */
function getUserInfo() {
  try {
    const userInfoStr = wx.getStorageSync('userInfo')
    if (userInfoStr) {
      return JSON.parse(userInfoStr)
    }
    return null
  } catch (error) {
    console.error('用户信息获取失败：', error)
    return null
  }
}

/**
 * 删除本地存储的用户信息
 */
function removeUserInfo() {
  try {
    wx.removeStorageSync('userInfo')
    console.log('用户信息已删除')
  } catch (error) {
    console.error('用户信息删除失败：', error)
  }
}

/**
 * 检查用户是否已登录
 * @returns {Boolean} 已登录返回true，未登录返回false
 */
function isLoggedIn() {
  const token = getToken()
  const userInfo = getUserInfo()
  return !!(token && userInfo)
}

/**
 * 检查登录状态，如果未登录则跳转到登录页
 * @returns {Boolean} 已登录返回true，未登录返回false
 */
function checkLogin() {
  if (!isLoggedIn()) {
    wx.showToast({
      title: '请先登录',
      icon: 'none',
      duration: 2000
    })
    setTimeout(() => {
      wx.navigateTo({
        url: '/pages/login/login'
      })
    }, 2000)
    return false
  }
  return true
}

/**
 * 用户退出登录
 * 清除本地存储的token和用户信息，跳转到登录页
 */
function logout() {
  wx.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        // 清除token和用户信息
        removeToken()
        removeUserInfo()
        
        wx.showToast({
          title: '已退出登录',
          icon: 'success',
          duration: 1500
        })
        
        // 跳转到登录页
        setTimeout(() => {
          wx.reLaunch({
            url: '/pages/login/login'
          })
        }, 1500)
      }
    }
  })
}

/**
 * 获取用户角色列表
 * @returns {Array} 用户角色数组
 */
function getUserRoles() {
  const userInfo = getUserInfo()
  if (userInfo && userInfo.roles) {
    return userInfo.roles
  }
  return []
}

/**
 * 检查用户是否有指定角色
 * @param {String} roleCode 角色代码（如：ROLE_USER, ROLE_ADMIN）
 * @returns {Boolean} 有该角色返回true，否则返回false
 */
function hasRole(roleCode) {
  const roles = getUserRoles()
  return roles.includes(roleCode)
}

/**
 * 检查用户是否是管理员
 * @returns {Boolean} 是管理员返回true，否则返回false
 */
function isAdmin() {
  return hasRole('ROLE_ADMIN')
}

/**
 * 检查用户是否是普通用户
 * @returns {Boolean} 是普通用户返回true，否则返回false
 */
function isUser() {
  return hasRole('ROLE_USER')
}

// 导出方法
module.exports = {
  setToken,
  getToken,
  removeToken,
  setUserInfo,
  getUserInfo,
  removeUserInfo,
  isLoggedIn,
  checkLogin,
  logout,
  getUserRoles,
  hasRole,
  isAdmin,
  isUser
}
