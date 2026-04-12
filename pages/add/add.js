Page({
  data: {
    title: '',
    price: '',
    desc: ''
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

  submit() {
    const db = wx.cloud.database()

    db.collection('houses').add({
      data: {
        title: this.data.title,
        price: Number(this.data.price),
        desc: this.data.desc,
        createTime: new Date()
      }
    }).then(res => {
      wx.showToast({ title: '成功' })
      console.log('成功', res)
    }).catch(err => {
      console.error('失败', err)
    })
  }
})