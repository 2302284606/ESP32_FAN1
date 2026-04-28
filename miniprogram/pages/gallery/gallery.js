Page({
  data: {
    images: []
  },

  onLoad: function () {
    this.loadImages()
  },

  loadImages: function () {
    try {
      const images = wx.getStorageSync('houseImages') || []
      this.setData({ images })
    } catch (e) {
      console.error('加载图片失败', e)
    }
  },

  chooseImage: function () {
    const that = this
    wx.chooseImage({
      count: 9,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function (res) {
        const tempFilePaths = res.tempFilePaths
        const newImages = [...that.data.images, ...tempFilePaths]
        that.setData({ images: newImages })
        that.saveImages(newImages)
      },
      fail: function (err) {
        console.error('选择图片失败', err)
      }
    })
  },

  previewImage: function (e) {
    const index = e.currentTarget.dataset.index
    wx.previewImage({
      urls: this.data.images,
      current: this.data.images[index]
    })
  },

  deleteImage: function (e) {
    const index = e.currentTarget.dataset.index
    const that = this
    wx.showModal({
      title: '提示',
      content: '确定要删除这张图片吗？',
      success: function (res) {
        if (res.confirm) {
          const newImages = that.data.images.filter((_, i) => i !== index)
          that.setData({ images: newImages })
          that.saveImages(newImages)
        }
      }
    })
  },

  saveImages: function (images) {
    try {
      wx.setStorageSync('houseImages', images)
    } catch (e) {
      console.error('保存图片失败', e)
    }
  }
})