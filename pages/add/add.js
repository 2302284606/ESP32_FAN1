Page({
  data: {
    title: '',
    price: '',
    desc: '',
    images: []
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
  },

  onPriceInput(e) {
    this.setData({ price: e.detail.value })
  },

  onDescInput(e) {
    this.setData({ desc: e.detail.value })
  },

  chooseImage() {
    wx.chooseImage({
      count: 9,
      success: res => {
        this.setData({ images: res.tempFilePaths })
      }
    })
  },

  submit() {
    if (this.data.images.length > 0) {
      // 上传图片
      wx.cloud.uploadFile({
        cloudPath: 'house/' + Date.now() + '.jpg',
        filePath: this.data.images[0],
        success: res => {
          const fileID = res.fileID
          this.saveHouse(fileID)
        },
        fail: err => {
          console.error('上传图片失败', err)
        }
      })
    } else {
      // 没有图片，直接保存
      this.saveHouse('')
    }
  },

  saveHouse(img) {
    const db = wx.cloud.database()

    db.collection('houses').add({
      data: {
        title: this.data.title,
        price: Number(this.data.price),
        desc: this.data.desc,
        img: img,
        createTime: new Date()
      }
    }).then(res => {
      wx.showToast({ title: '成功' })
      console.log('成功', res)
      wx.navigateBack()
    }).catch(err => {
      console.error('失败', err)
    })
  }
})