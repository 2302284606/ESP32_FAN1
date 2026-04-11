Page({
  data: { list: [] },

  onShow() {
    wx.cloud.database().collection('houses')
      .orderBy('createTime', 'desc')
      .get()
      .then(res => {
        this.setData({ list: res.data })
      })
  },

  goDetail(e) {
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id
    })
  },

  goAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    })
  }
})