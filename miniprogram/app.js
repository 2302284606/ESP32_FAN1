App({
  onLaunch() {
    wx.cloud.init({
      env: '你的envId'
    })
  }
})