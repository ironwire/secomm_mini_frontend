/**
 * API接口封装模块
 * 统一管理所有的API接口
 */

const request = require('./request.js')

/**
 * ================================
 * 认证相关API
 * ================================
 */

/**
 * 用户登录
 * @param {Object} data 登录信息 {username, password}
 * @returns {Promise} 返回包含token和用户信息的Promise
 */
function login(data) {
  return request.post('/api/auth/signin', data, false)
}

/**
 * 用户注册
 * @param {Object} data 注册信息 {username, password, realName, phone, gender, roleCode}
 * @returns {Promise}
 */
function register(data) {
  return request.post('/api/auth/signup', data, false)
}

/**
 * 获取所有角色列表
 * @returns {Promise} 返回角色列表
 */
function getRoles() {
  return request.get('/api/auth/roles', {}, false)
}

/**
 * ================================
 * 商品相关API（示例，需要根据实际后端接口调整）
 * ================================
 */

/**
 * 获取商品列表
 * @param {Object} params 查询参数 {page, size, keyword, categoryId}
 * @returns {Promise} 返回商品列表
 */
function getProducts(params) {
  return request.get('/api/products', params, false)
}

/**
 * 获取商品详情
 * @param {Number} id 商品ID
 * @returns {Promise} 返回商品详情
 */
function getProductDetail(id) {
  return request.get(`/api/products/${id}`, {}, false)
}

/**
 * 搜索商品
 * @param {String} keyword 搜索关键词
 * @param {Number} page 页码
 * @param {Number} size 每页数量
 * @returns {Promise} 返回搜索结果
 */
function searchProducts(keyword, page = 1, size = 10) {
  return request.get('/api/products/search', {
    keyword: keyword,
    page: page,
    size: size
  }, false)
}

/**
 * ================================
 * 分类相关API（示例）
 * ================================
 */

/**
 * 获取商品分类列表
 * @returns {Promise} 返回分类列表
 */
function getCategories() {
  return request.get('/api/categories', {}, false)
}

/**
 * 根据分类ID获取商品
 * @param {Number} categoryId 分类ID
 * @param {Number} page 页码
 * @param {Number} size 每页数量
 * @returns {Promise} 返回商品列表
 */
function getProductsByCategory(categoryId, page = 1, size = 10) {
  return request.get('/api/products', {
    categoryId: categoryId,
    page: page,
    size: size
  }, false)
}

/**
 * ================================
 * 购物车相关API（示例）
 * ================================
 */

/**
 * 获取购物车列表
 * @returns {Promise} 返回购物车商品列表
 */
function getCart() {
  return request.get('/api/cart', {}, true)
}

/**
 * 添加商品到购物车
 * @param {Object} data {productId, quantity}
 * @returns {Promise}
 */
function addToCart(data) {
  return request.post('/api/cart', data, true)
}

/**
 * 更新购物车商品数量
 * @param {Number} id 购物车项ID
 * @param {Number} quantity 新的数量
 * @returns {Promise}
 */
function updateCartItem(id, quantity) {
  return request.put(`/api/cart/${id}`, { quantity: quantity }, true)
}

/**
 * 删除购物车商品
 * @param {Number} id 购物车项ID
 * @returns {Promise}
 */
function deleteCartItem(id) {
  return request.del(`/api/cart/${id}`, {}, true)
}

/**
 * 清空购物车
 * @returns {Promise}
 */
function clearCart() {
  return request.del('/api/cart', {}, true)
}

/**
 * ================================
 * 订单相关API（示例，供后续扩展使用）
 * ================================
 */

/**
 * 获取订单列表
 * @param {Object} params 查询参数 {page, size, status}
 * @returns {Promise} 返回订单列表
 */
function getOrders(params) {
  return request.get('/api/orders', params, true)
}

/**
 * 获取订单详情
 * @param {Number} id 订单ID
 * @returns {Promise} 返回订单详情
 */
function getOrderDetail(id) {
  return request.get(`/api/orders/${id}`, {}, true)
}

/**
 * 创建订单
 * @param {Object} data 订单数据
 * @returns {Promise} 返回创建的订单信息
 */
function createOrder(data) {
  return request.post('/api/orders', data, true)
}

/**
 * ================================
 * 用户相关API（示例）
 * ================================
 */

/**
 * 获取当前用户信息
 * @returns {Promise} 返回用户信息
 */
function getCurrentUser() {
  return request.get('/api/user/profile', {}, true)
}

/**
 * 获取当前用户地址信息
 * @returns {Promise} 返回用户地址信息
 */
function getUserAddresses() {
  return request.get('/api/user/addresses', {}, true)
}

/**
 * 更新用户信息
 * @param {Object} data 用户信息
 * @returns {Promise}
 */
function updateUserInfo(data) {
  return request.put('/api/user/profile', data, true)
}

/**
 * 修改密码
 * @param {Object} data {oldPassword, newPassword}
 * @returns {Promise}
 */
function changePassword(data) {
  return request.put('/api/user/password', data, true)
}

// 导出所有API方法
module.exports = {
  // 认证相关
  login,
  register,
  getRoles,
  
  // 商品相关
  getProducts,
  getProductDetail,
  searchProducts,
  
  // 分类相关
  getCategories,
  getProductsByCategory,
  
  // 购物车相关
  getCart,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
  
  // 订单相关
  getOrders,
  getOrderDetail,
  createOrder,
  
  // 用户相关
  getCurrentUser,
  getUserAddresses,
  updateUserInfo,
  changePassword
}
