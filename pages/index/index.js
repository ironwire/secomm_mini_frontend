// pages/index/index.js
const app = getApp()

Page({
  data: {
    categories: [],
    products: [],
    selectedCategoryId: null,
    searchKeyword: '',
    
    // 分页
    currentPage: 0,
    pageSize: 10,
    totalPages: 0,
    totalElements: 0,
    
    // 状态
    loading: false,
    loadingMore: false,
    isRefreshing: false,
    noMore: false
  },

  onLoad() {
    this.fetchCategories()
    this.fetchProducts()
  },

  // 获取分类列表
  async fetchCategories() {
    try {
      const res = await app.request({
        url: '/api/categories',
        method: 'GET'
      })
      
      console.log('分类响应:', res)
      
      if (res.data.status === 200) {
        this.setData({
          categories: res.data.data
        })
      }
    } catch (error) {
      console.error('获取分类失败:', error)
    }
  },

  // 获取商品列表
  async fetchProducts(categoryId = null, page = 0, append = false) {
    if (this.data.loading || this.data.loadingMore) return

    this.setData({
      loading: !append,
      loadingMore: append
    })

    try {
      let url = categoryId
        ? `/api/products/category/${categoryId}`
        : `/api/products`
      
      url += `?page=${page}&size=${this.data.pageSize}`

      const res = await app.request({
        url,
        method: 'GET'
      })

      console.log('商品响应:', res)

      if (res.data.status === 200) {
        const { content, pageNumber, totalPages, totalElements } = res.data.data
        
        // 处理图片URL
        const processedProducts = content.map(item => ({
          ...item,
          fullImageUrl: this.getImageUrl(item.imageUrl)
        }))

        this.setData({
          products: append 
            ? [...this.data.products, ...processedProducts] 
            : processedProducts,
          currentPage: pageNumber,
          totalPages,
          totalElements,
          noMore: pageNumber >= totalPages - 1
        })
      }
    } catch (error) {
      console.error('获取商品失败:', error)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      this.setData({
        loading: false,
        loadingMore: false,
        isRefreshing: false
      })
    }
  },

  // 搜索商品
  async searchProducts(keyword, page = 0) {
    if (!keyword.trim()) {
      this.showAllProducts()
      return
    }

    this.setData({ loading: true })

    try {
      const url = `/api/products/search?keyword=${encodeURIComponent(keyword.trim())}&page=${page}&size=${this.data.pageSize}`
      
      const res = await app.request({
        url,
        method: 'GET'
      })

      if (res.data.status === 200) {
        const { content, pageNumber, totalPages, totalElements } = res.data.data
        
        const processedProducts = content.map(item => ({
          ...item,
          fullImageUrl: this.getImageUrl(item.imageUrl)
        }))

        this.setData({
          products: processedProducts,
          currentPage: pageNumber,
          totalPages,
          totalElements,
          selectedCategoryId: null,
          noMore: pageNumber >= totalPages - 1
        })
      }
    } catch (error) {
      console.error('搜索失败:', error)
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
    
    return `${app.globalData.baseUrl}${processedUrl}`
  },

  // 选择分类
  selectCategory(e) {
    const categoryId = e.currentTarget.dataset.id
    this.setData({
      selectedCategoryId: categoryId,
      searchKeyword: '',
      currentPage: 0,
      noMore: false
    })
    this.fetchProducts(categoryId, 0)
  },

  // 显示所有商品
  showAllProducts() {
    this.setData({
      selectedCategoryId: null,
      searchKeyword: '',
      currentPage: 0,
      noMore: false
    })
    this.fetchProducts(null, 0)
  },

  // 搜索输入
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
  },

  // 执行搜索
  onSearch() {
    this.searchProducts(this.data.searchKeyword)
  },

  // 清除搜索
  clearSearch() {
    this.setData({ searchKeyword: '' })
    this.showAllProducts()
  },

  // 下拉刷新
  onRefresh() {
    this.setData({
      isRefreshing: true,
      currentPage: 0,
      noMore: false
    })
    
    if (this.data.searchKeyword) {
      this.searchProducts(this.data.searchKeyword, 0)
    } else {
      this.fetchProducts(this.data.selectedCategoryId, 0)
    }
  },

  // 上拉加载更多
  onLoadMore() {
    if (this.data.noMore || this.data.loadingMore) return
    
    const nextPage = this.data.currentPage + 1
    if (nextPage < this.data.totalPages) {
      this.fetchProducts(this.data.selectedCategoryId, nextPage, true)
    }
  },

  // 跳转商品详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product-detail/product-detail?id=${id}`
    })
  },

  // 加入购物车
// 加入购物车
async addToCart(e) {
  const product = e.currentTarget.dataset.product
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

  try {
    const res = await app.request({
      url: '/api/cart/items',
      method: 'POST',
      header: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      data: {
        productId: product.id,
        quantity: 1
      }
    })

    console.log('添加购物车响应:', res)

    if (res.data.status === 200) {
      wx.showToast({
        title: '已加入购物车',
        icon: 'success'
      })
    } else {
      wx.showToast({
        title: res.data.message || '添加失败',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('添加购物车失败:', error)
    wx.showToast({ title: '添加失败', icon: 'none' })
  }
},
  // 页面分享
  onShareAppMessage() {
    return {
      title: '发现好物',
      path: '/pages/index/index'
    }
  }
})