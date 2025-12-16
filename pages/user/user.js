/**
 * 个人中心页面
 * 包含：审批状态、个人信息、地址管理、订单管理
 */

const auth = require('../../utils/auth.js')
const api = require('../../utils/api.js')

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 登录状态
    isLoggedIn: false,
    userInfo: null,
    
    // Tab导航
    tabs: [
      { key: 'approval', label: '审批状态' },
      { key: 'profile', label: '个人信息' },
      { key: 'addresses', label: '地址管理' },
      { key: 'orders', label: '订单管理' }
    ],
    activeTab: 'approval',
    
    // 加载状态
    loading: {
      approval: false,
      profile: false,
      addresses: false,
      orders: false
    },
    
    // 个人信息编辑
    editMode: false,
    updating: false,
    profileForm: {
      phone: ''
    },
    
    // 地址管理
    editShippingAddress: false,
    editBillingAddress: false,
    updatingShipping: false,
    updatingBilling: false,
    shippingAddressForm: {
      country: '',
      state: '',
      city: '',
      street: '',
      zipCode: ''
    },
    billingAddressForm: {
      country: '',
      state: '',
      city: '',
      street: '',
      zipCode: ''
    },
    
    // 订单管理
    orders: [],
    orderPagination: {
      currentPage: 0,
      totalPages: 0,
      totalElements: 0
    },
    
    // 订单详情
    showOrderDetail: false,
    selectedOrder: null,
    loadingOrderDetail: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('个人中心页面加载')
    this.checkLoginAndLoad()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.checkLoginAndLoad()
  },

  /**
   * 检查登录状态并加载数据
   */
  checkLoginAndLoad: function () {
    const isLoggedIn = auth.isLoggedIn()
    const userInfo = auth.getUserInfo()
    
    this.setData({
      isLoggedIn: isLoggedIn,
      userInfo: userInfo
    })
    
    if (isLoggedIn) {
      this.loadUserInfo()
      this.loadUserAddresses()
    }
  },

  /**
   * 切换Tab
   */
  switchTab: function (e) {
    const tabKey = e.currentTarget.dataset.key
    this.setData({
      activeTab: tabKey
    })
    
    // 切换到订单tab时加载订单
    if (tabKey === 'orders' && this.data.orders.length === 0) {
      this.loadOrders(0)
    }
  },

  /**
   * 加载用户信息
   */
  loadUserInfo: function () {
    this.setData({
      'loading.approval': true,
      'loading.profile': true
    })
    
    api.getCurrentUser()
      .then(res => {
        const userInfo = res.data
        this.setData({
          userInfo: userInfo,
          'profileForm.phone': userInfo.phone
        })
        // 更新本地存储的用户信息
        auth.setUserInfo(userInfo)
      })
      .catch(err => {
        console.error('加载用户信息失败:', err)
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({
          'loading.approval': false,
          'loading.profile': false
        })
      })
  },

  /**
   * 加载用户地址
   */
  loadUserAddresses: function () {
    this.setData({
      'loading.addresses': true
    })
    
    api.getUserAddresses()
      .then(res => {
        const addresses = res.data || []
        console.log(addresses)
        const shippingAddr = addresses.find(addr => addr.addressType === 'SHIPPING')
        const billingAddr = addresses.find(addr => addr.addressType === 'BILLING')
        
        if (shippingAddr) {
          this.setData({
            shippingAddressForm: {
              country: shippingAddr.country || '',
              state: shippingAddr.state || '',
              city: shippingAddr.city || '',
              street: shippingAddr.street || '',
              zipCode: shippingAddr.zipCode || ''
            }
          })
        }
        
        if (billingAddr) {
          this.setData({
            billingAddressForm: {
              country: billingAddr.country || '',
              state: billingAddr.state || '',
              city: billingAddr.city || '',
              street: billingAddr.street || '',
              zipCode: billingAddr.zipCode || ''
            }
          })
        }
      })
      .catch(err => {
        console.error('加载地址失败:', err)
      })
      .finally(() => {
        this.setData({
          'loading.addresses': false
        })
      })
  },

  /**
   * 加载订单列表
   */
  loadOrders: function (page = 0) {
    this.setData({
      'loading.orders': true
    })
    
    api.getOrders({ page: page, size: 10 })
      .then(res => {
        this.setData({
          orders: res.data.content || [],
          orderPagination: {
            currentPage: res.data.pageNumber || 0,
            totalPages: res.data.totalPages || 0,
            totalElements: res.data.totalElements || 0
          }
        })
      })
      .catch(err => {
        console.error('加载订单失败:', err)
        wx.showToast({
          title: '加载订单失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({
          'loading.orders': false
        })
      })
  },

  /**
   * 查看订单详情
   */
  viewOrderDetail: function (e) {
    const orderId = e.currentTarget.dataset.id
    
    this.setData({
      showOrderDetail: true,
      loadingOrderDetail: true,
      selectedOrder: null
    })
    
    api.getOrderDetail(orderId)
      .then(res => {
        this.setData({
          selectedOrder: res.data
        })
      })
      .catch(err => {
        console.error('加载订单详情失败:', err)
        wx.showToast({
          title: '加载失败',
          icon: 'none'
        })
        this.closeOrderDetail()
      })
      .finally(() => {
        this.setData({
          loadingOrderDetail: false
        })
      })
  },

  /**
   * 关闭订单详情
   */
  closeOrderDetail: function () {
    this.setData({
      showOrderDetail: false,
      selectedOrder: null
    })
  },

  /**
   * 切换编辑模式
   */
  toggleEditMode: function () {
    this.setData({
      editMode: !this.data.editMode
    })
  },

  /**
   * 输入框变化
   */
  onInputChange: function (e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    this.setData({
      [`profileForm.${field}`]: value
    })
  },

  /**
   * 更新个人信息
   */
  updateProfile: function () {
    this.setData({
      updating: true
    })
    
    api.updateUserInfo(this.data.profileForm)
      .then(res => {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        })
        this.setData({
          editMode: false
        })
        this.loadUserInfo()
      })
      .catch(err => {
        console.error('更新失败:', err)
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({
          updating: false
        })
      })
  },

  /**
   * 切换地址编辑模式
   */
  toggleShippingEdit: function () {
    this.setData({
      editShippingAddress: !this.data.editShippingAddress
    })
  },

  toggleBillingEdit: function () {
    this.setData({
      editBillingAddress: !this.data.editBillingAddress
    })
  },

  /**
   * 地址输入变化
   */
  onAddressChange: function (e) {
    const type = e.currentTarget.dataset.type
    const field = e.currentTarget.dataset.field
    const value = e.detail.value
    
    if (type === 'shipping') {
      this.setData({
        [`shippingAddressForm.${field}`]: value
      })
    } else {
      this.setData({
        [`billingAddressForm.${field}`]: value
      })
    }
  },

  /**
   * 更新送货地址
   */
  updateShippingAddress: function () {
    this.setData({
      updatingShipping: true
    })
    
    api.updateShippingAddress(this.data.shippingAddressForm)
      .then(res => {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        })
        this.setData({
          editShippingAddress: false
        })
      })
      .catch(err => {
        console.error('更新失败:', err)
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({
          updatingShipping: false
        })
      })
  },

  /**
   * 更新账单地址
   */
  updateBillingAddress: function () {
    this.setData({
      updatingBilling: true
    })
    
    api.updateBillingAddress(this.data.billingAddressForm)
      .then(res => {
        wx.showToast({
          title: '更新成功',
          icon: 'success'
        })
        this.setData({
          editBillingAddress: false
        })
      })
      .catch(err => {
        console.error('更新失败:', err)
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        })
      })
      .finally(() => {
        this.setData({
          updatingBilling: false
        })
      })
  },

  /**
   * 订单分页
   */
  prevPage: function () {
    if (this.data.orderPagination.currentPage > 0) {
      this.loadOrders(this.data.orderPagination.currentPage - 1)
    }
  },

  nextPage: function () {
    if (this.data.orderPagination.currentPage < this.data.orderPagination.totalPages - 1) {
      this.loadOrders(this.data.orderPagination.currentPage + 1)
    }
  },

  /**
   * 跳转到登录页
   */
  goToLogin: function () {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  /**
   * 退出登录
   */
  handleLogout: function () {
    auth.logout()
  },

  /**
   * 格式化日期
   */
  formatDate: function (dateString) {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    } catch (error) {
      return 'N/A'
    }
  },

  /**
   * 获取审批状态文本
   */
  getApprovalStatusText: function (status) {
    const statusMap = {
      'PENDING': '待审批',
      'APPROVED': '已通过',
      'REJECTED': '已拒绝'
    }
    return statusMap[status] || '未知'
  },

  /**
   * 获取订单状态文本
   */
  getOrderStatusText: function (status) {
    const statusMap = {
      'PENDING': '待处理',
      'CONFIRMED': '已确认',
      'SHIPPED': '已发货',
      'DELIVERED': '已送达',
      'CANCELLED': '已取消'
    }
    return statusMap[status] || status
  }
})
