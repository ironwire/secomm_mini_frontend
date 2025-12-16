// pages/cart/cart.js
const app = getApp()

Page({
  data: {
    isLoggedIn: false,
    loading: false,
    cartItems: [],
    allSelected: false,
    selectedCount: 0,
    totalPrice: '0.00'
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    if (this.data.isLoggedIn) {
      this.fetchCart()
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    this.setData({ isLoggedIn: !!token })
  },

  // 获取购物车
  async fetchCart() {
    const token = wx.getStorageSync('token')
    if (!token) return

    this.setData({ loading: true })

    try {
      const res = await app.request({
        url: '/api/cart/items',  // 修正：使用正确的端点
        method: 'GET',
        header: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('购物车数据:', res)

      if (res.data.status === 200) {
        // 修正：data.data 直接就是数组
        const items = (res.data.data || []).map(item => ({
          ...item,
          selected: true,
          fullImageUrl: this.getImageUrl(item.imageUrl)
        }))

        this.setData({ cartItems: items })
        this.calculateTotal()
      }
    } catch (error) {
      console.error('获取购物车失败:', error)
    } finally {
      this.setData({ loading: false })
    }
  },

  // 处理图片URL
  getImageUrl(imageUrl) {
    if (!imageUrl) return ''
    if (imageUrl.startsWith('http')) return imageUrl
    
    const processedUrl = imageUrl.startsWith('/uploads') 
      ? imageUrl 
      : `/uploads${imageUrl}`
    console.log("图片的URL：", processedUrl)
    return `${app.globalData.baseUrl}${processedUrl}`
  },

  // 计算总价
  calculateTotal() {
    const { cartItems } = this.data
    const selectedItems = cartItems.filter(item => item.selected)
    
    const totalPrice = selectedItems.reduce((sum, item) => {
      return sum + (parseFloat(item.unitPrice) * item.quantity)
    }, 0)

    this.setData({
      selectedCount: selectedItems.length,
      totalPrice: totalPrice.toFixed(2),
      allSelected: cartItems.length > 0 && selectedItems.length === cartItems.length
    })
  },

  // 切换选择
  toggleSelect(e) {
    const id = e.currentTarget.dataset.id
    const cartItems = this.data.cartItems.map(item => {
      if (item.id === id) {
        return { ...item, selected: !item.selected }
      }
      return item
    })

    this.setData({ cartItems })
    this.calculateTotal()
  },

  // 全选/取消全选
  toggleSelectAll() {
    const newSelected = !this.data.allSelected
    const cartItems = this.data.cartItems.map(item => ({
      ...item,
      selected: newSelected
    }))

    this.setData({ cartItems })
    this.calculateTotal()
  },

  // 减少数量
  async decreaseQty(e) {
    const item = e.currentTarget.dataset.item
    if (item.quantity <= 1) return

    await this.updateQuantity(item.id, item.quantity - 1)
  },

  // 增加数量
  async increaseQty(e) {
    const item = e.currentTarget.dataset.item
    await this.updateQuantity(item.id, item.quantity + 1)
  },

  // 更新数量
  async updateQuantity(cartItemId, quantity) {
    const token = wx.getStorageSync('token')

    console.log('更新购物车项:', cartItemId, '数量:', quantity)

    try {
      const res = await app.request({
        url: `/api/cart/items/${cartItemId}`,
        method: 'PUT',
        header: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        data: { quantity: parseInt(quantity) }
      })

      console.log('更新响应:', res)

      if (res.data.status === 200) {
        // 更新本地数据
        const cartItems = this.data.cartItems.map(item => {
          if (item.id === cartItemId) {
            return { ...item, quantity }
          }
          return item
        })

        this.setData({ cartItems })
        this.calculateTotal()
      } else {
        wx.showToast({ title: res.data.message || '更新失败', icon: 'none' })
      }
    } catch (error) {
      console.error('更新数量失败:', error)
    }
  },

  // 删除商品
  deleteItem(e) {
    const id = e.currentTarget.dataset.id

    wx.showModal({
      title: '提示',
      content: '确定要删除该商品吗？',
      success: async (res) => {
        if (res.confirm) {
          await this.doDeleteItem(id)
        }
      }
    })
  },

  async doDeleteItem(cartItemId) {
    const token = wx.getStorageSync('token')

    console.log('删除购物车项:', cartItemId)

    try {
      const res = await app.request({
        url: `/api/cart/items/${cartItemId}`,
        method: 'DELETE',
        header: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('删除响应:', res)

      if (res.data.status === 200) {
        const cartItems = this.data.cartItems.filter(item => item.id !== cartItemId)
        this.setData({ cartItems })
        this.calculateTotal()
        wx.showToast({ title: '已删除', icon: 'success' })
      } else {
        wx.showToast({ title: res.data.message || '删除失败', icon: 'none' })
      }
    } catch (error) {
      console.error('删除失败:', error)
    }
  },

  // 去结算
  checkout() {
    if (this.data.selectedCount === 0) return

    const selectedItems = this.data.cartItems.filter(item => item.selected)
    const itemIds = selectedItems.map(item => item.id).join(',')

    wx.navigateTo({
      url: `/pages/order-confirm/order-confirm?cartItemIds=${itemIds}`
    })
  },

  // 去登录
  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' })
  },

  // 去逛逛
  goShopping() {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 去商品详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  }
})