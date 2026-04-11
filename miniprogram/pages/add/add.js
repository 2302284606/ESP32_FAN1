Page({
  data: {
    title: '',
    price: '',
    desc: '',
    images: []
  },

  input(e) {
    const key = e.currentTarget.dataset.key
    this.setData({ [key]: e.detail.value })
  },

  chooseImg() {
    wx.chooseImage({
      count: 9,
      success: res => {
        this.setData({ images: res.tempFilePaths })
      }
    })
  },

  submit() {
    const db = wx.cloud.database()

    Promise.all(
      this.data.images.map(file => {
        return wx.cloud.uploadFile({
          cloudPath: 'house/' + Date.now() + '.jpg',
          filePath: file
        })
      })
    ).then(res => {
      const urls = res.map(i => i.fileID)

      db.collection('houses').add({
        data: {
          title: this.data.title,
          price: this.data.price,
          desc: this.data.desc,
          images: urls,
          createTime: new Date()
        }
      }).then(() => {
        wx.showToast({ title: '发布成功' })
        wx.navigateBack()
      })
    })
  }
})