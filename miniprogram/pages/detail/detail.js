Page({
  data: { data: {} },

  onLoad(options) {
    wx.cloud.database().collection('houses')
      .doc(options.id)
      .get()
      .then(res => {
        this.setData({ data: res.data })
      })
  },

  onShareAppMessage() {
    return {
      title: this.data.data.title,
      path: '/pages/detail/detail?id=' + this.data.data._id
    }
  }
})