// pages/product-detail/product-detail.js
const app = getApp()

Page({
  data: {
    productId: null,
    product: {},
    loading: true,
    quantity: 1,
    showQuantityModal: false,
    cartCount: 0
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ productId: options.id })
      this.fetchProductDetail(options.id)
      this.fetchCartCount()
    }
  },

  onShow() {
    this.fetchCartCount()
  },

  // 获取商品详情
  async fetchProductDetail(id) {
    this.setData({ loading: true })
    
    try {
      const res = await app.request({
        url: `/api/products/${id}`,
        method: 'GET'
      })

      console.log('商品详情:', res)

      if (res.data.status === 200) {
        const product = res.data.data
        product.fullImageUrl = this.getImageUrl(product.imageUrl)
        
        this.setData({ product })
        
        // 设置页面标题
        wx.setNavigationBarTitle({
          title: product.name || '商品详情'
        })
      } else {
        wx.showToast({ title: '商品不存在', icon: 'none' })
      }
    } catch (error) {
      console.error('获取商品详情失败:', error)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 获取购物车数量 - 修改这个方法
async fetchCartCount() {
  const token = wx.getStorageSync('token')
  if (!token) return

  try {
    const res = await app.request({
      url: '/api/cart/items',  // 修正端点
      method: 'GET',
      header: {
        'Authorization': `Bearer ${token}`
      }
    })

    if (res.data.status === 200) {
      // 修正：data.data 直接就是数组
      const items = res.data.data || []
      const count = items.reduce((sum, item) => sum + item.quantity, 0)
      this.setData({ cartCount: count })
    }
  } catch (error) {
    console.error('获取购物车数量失败:', error)
  }
},

  // 处理图片URL
  getImageUrl(imageUrl) {
    if (!imageUrl) return ''
    if (imageUrl.startsWith('http')) return imageUrl
    
    const processedUrl = imageUrl.startsWith('/uploads') 
      ? imageUrl 
      : `/uploads${imageUrl}`
    
    return `${app.globalData.baseUrl}${processedUrl}`
  },

  // 显示数量选择弹窗
  showQuantityModal() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/login/login' })
          }
        }
      })
      return
    }
    
    this.setData({ 
      showQuantityModal: true,
      quantity: 1
    })
  },

  // 隐藏数量选择弹窗
  hideQuantityModal() {
    this.setData({ showQuantityModal: false })
  },

  // 减少数量
  decreaseQuantity() {
    if (this.data.quantity > 1) {
      this.setData({ quantity: this.data.quantity - 1 })
    }
  },

  // 增加数量
  increaseQuantity() {
    const maxStock = this.data.product.unitsInStock || 99
    if (this.data.quantity < maxStock) {
      this.setData({ quantity: this.data.quantity + 1 })
    } else {
      wx.showToast({ title: '库存不足', icon: 'none' })
    }
  },

  // 手动输入数量
  onQuantityInput(e) {
    let quantity = parseInt(e.detail.value) || 1
    const maxStock = this.data.product.unitsInStock || 99
    
    if (quantity < 1) quantity = 1
    if (quantity > maxStock) quantity = maxStock
    
    this.setData({ quantity })
  },

  // 确认加入购物车
  async confirmAddToCart() {
    const token = wx.getStorageSync('token')
    
    try {
      const res = await app.request({
        url: '/api/cart/items',
        method: 'POST',
        header: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        data: {
          productId: this.data.product.id,
          quantity: this.data.quantity
        }
      })

      if (res.data.status === 200) {
        wx.showToast({ title: '已加入购物车', icon: 'success' })
        this.hideQuantityModal()
        this.fetchCartCount()
      } else {
        wx.showToast({ title: res.data.message || '添加失败', icon: 'none' })
      }
    } catch (error) {
      console.error('添加购物车失败:', error)
      wx.showToast({ title: '添加失败', icon: 'none' })
    }
  },

  // 立即购买
  buyNow() {
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/login/login' })
          }
        }
      })
      return
    }
    
    // 跳转到订单确认页（带商品信息）
    wx.navigateTo({
      url: `/pages/order-confirm/order-confirm?productId=${this.data.product.id}&quantity=${this.data.quantity}`
    })
  },

  // 回到首页
  goToHome() {
    wx.switchTab({ url: '/pages/index/index' })
  },

  // 去购物车
  goToCart() {
    wx.switchTab({ url: '/pages/cart/cart' })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: this.data.product.name,
      path: `/pages/product-detail/product-detail?id=${this.data.productId}`
    }
  }
})